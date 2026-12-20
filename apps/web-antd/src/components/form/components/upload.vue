<script setup lang="ts">
import type { UploadChangeParam, UploadFile } from 'ant-design-vue';

import type { PropType } from 'vue';

import { computed, onMounted, ref, useAttrs, watch } from 'vue';

import { useAccessStore } from '@vben/stores';

import { Button, message, Upload } from 'ant-design-vue';

import { onApiError } from '#/api/request';
import {
  abortDirectUpload,
  abortMultipartUpload,
  completeDirectUpload,
  completeMultipartUpload,
  getFileInfoByIds,
  initiateDirectUpload,
  initiateMultipartUpload,
  sysFileInfoPreviewLink,
  uploadPart,
} from '#/api/sys/file-info';
import FilePreview from '#/components/file-preview/index.vue';
import {
  PREVIEW_UNSUPPORTED_HINT,
  previewSupported,
} from '#/components/file-preview/preview';
import { Icon } from '#/components/icon';
import { $t } from '#/locales';
import { omit } from '#/util/tool';

defineOptions({
  name: 'Upload',
  inheritAttrs: false,
});
const props = defineProps({
  value: {
    // 文件id，多个使用英文逗号分割
    type: [String] as PropType<string>,
    default: undefined,
  },
  action: {
    // 上传的地址
    type: String,
    default: `${import.meta.env.VITE_GLOB_API_URL}/sys/fileInfo/upload`,
  },
  headers: {
    // 上传请求的 headers
    type: Object,
    default: () => ({}),
  },
  disabled: {
    // 是否禁用
    type: Boolean,
    default: false,
  },
  listType: {
    // 上传类型
    type: String as PropType<'picture' | 'picture-card' | 'text'>,
    default: 'text',
  },
  maxCount: {
    // 最大上传数量
    type: Number,
    default: undefined,
  },
  uploadName: {
    // 文件上传字段名,name被字段名覆写了，要换成uploadName
    type: String,
    default: undefined,
  },
  separator: {
    // 文件id分隔符
    type: String,
    default: ',',
  },
  accept: {
    // 接受的文件类型
    type: String,
    default: undefined,
  },
  multipart: {
    // 是否启用分片上传
    type: Boolean,
    default: false,
  },
  directUpload: {
    // 是否启用客户端直传（默认关闭，保持旧 action/分片链路）
    type: Boolean,
    default: false,
  },
  chunkSize: {
    // 分片大小（字节）
    type: Number,
    default: 5 * 1024 * 1024, // 默认5MB
  },
  maxSize: {
    // 最大文件大小（单位MB，与设计器"单文件大小"口径一致）
    type: Number,
    default: 5 * 1024, // 默认5120MB
  },
  objectType: {
    // 对象类型
    type: String,
    default: 'default',
  },
  data: {
    // 上传时附带的额外参数
    type: Object,
    default: () => ({}),
  },
});
const emits = defineEmits(['update:modelValue']);
const accessStore = useAccessStore();
const fileList = ref<UploadFile[]>([]);
// 新增状态
const uploadId = ref<string>(''); // 上传会话ID
const currentChunk = ref<number>(0); // 当前分片序号
const totalChunks = ref<number>(0); // 总分片数
const isUploading = ref(false); // 上传状态标志
const uploadProgress = ref<number>(0); // 上传进度
const attrs = useAttrs();
// 条目预览抽屉：点文件名/缩略图触发（antd Upload preview 事件）
const previewState = ref<any>({ open: false });
const handleItemPreview = async (file: any) => {
  const ext = (file.name || '').split('.').pop()?.toLowerCase() || '';
  if (!previewSupported(ext)) {
    // 内置不支持的类型：向后端签外部预览直链（框架 issue 2026-12-05）
    const fileInfoId = String(file.fileInfoId || file.uid || '');
    let externalPreviewUrl = '';
    if (fileInfoId) {
      try {
        const data = await sysFileInfoPreviewLink({ fileInfoId });
        externalPreviewUrl = data?.externalPreviewUrl || '';
      } catch {
        // 未配置预览服务或签发失败：回落到原有提示
      }
    }
    if (!externalPreviewUrl) {
      message.warning(PREVIEW_UNSUPPORTED_HINT);
      return;
    }
    previewState.value = {
      open: true,
      // 抽屉里的「下载原文件」仍走受控下载，要把 id 一起带上
      fileInfoId,
      filename: file.name,
      externalPreviewUrl,
    };
    return;
  }
  previewState.value = {
    open: true,
    fileInfoId: String(file.fileInfoId || file.uid || ''),
    url: file.url,
    filename: file.name,
  };
};
const bindProps = computed(() => {
  return {
    ...omit(attrs, ['onChange', 'onInput', 'onBlur', 'name']),
    ...props,
    name: props.uploadName || 'file',
  };
});
// 初始化分片上传
const initializeChunk = async (file: File) => {
  try {
    const initData = {
      contentType: file.type,
      originalFilename: file.name,
      objectType: props.objectType,
      size: file.size.toString(),
      ...props.data,
    };
    const response = await initiateMultipartUpload(initData);
    if (!response) throw new Error($t('component.upload.initFailed'));
    return response;
  } catch (error) {
    message.error($t('component.upload.initFailed'));
    throw error;
  }
};

// 文件切片
const createFileChunks = (file: File) => {
  const chunks = [];
  let start = 0;
  let index = 0;
  totalChunks.value = Math.ceil(file.size / props.chunkSize);

  while (start < file.size) {
    const chunk = file.slice(start, start + props.chunkSize);
    chunks.push({
      chunk,
      index,
    });
    start += props.chunkSize;
    index++;
  }
  return chunks;
};

// 上传单个切片
const uploadChunk = async (
  chunk: Blob,
  filename: string,
  uploadId: string,
  fileInfoId: string,
  index: number,
) => {
  await uploadPart({
    partNumber: index + 1,
    uploadId,
    fileInfoId,
    file: new File([chunk], filename),
  });
  currentChunk.value = index + 1;
  uploadProgress.value = Math.round(((index + 1) / totalChunks.value) * 100);
};

// 分片上传方法
const uploadMultipart = async (file: File) => {
  try {
    isUploading.value = true;
    uploadProgress.value = 0;

    // 1. 初始化分片上传
    const initResponse = await initializeChunk(file);
    uploadId.value = initResponse.uploadId;
    const fileInfoId = initResponse.fileInfoId;

    // 2. 分片上传
    const chunks = createFileChunks(file);
    for (const chunk of chunks) {
      try {
        await uploadChunk(
          chunk.chunk,
          file.name,
          uploadId.value,
          fileInfoId,
          chunk.index,
        );
      } catch {
        // 取消上传
        await abortMultipartUpload({
          fileInfoId,
        });
        return {};
      }
    }

    // 3. 完成上传
    const completeRes = await completeMultipartUpload({
      uploadId: uploadId.value,
      fileInfoId,
    });

    return {
      uid: completeRes.fileInfoId,
      name: file.name,
      response: { data: { fileInfoId: completeRes.fileInfoId } },
    };
  } catch (error) {
    message.error($t('component.upload.uploadFailed', { name: file.name }));
    throw error;
  } finally {
    isUploading.value = false;
    uploadProgress.value = 0;
  }
};
const xhrDirectUpload = (
  method: 'POST' | 'PUT',
  url: string,
  body: File | FormData,
  uploadHeaders: Record<string, string> | undefined,
  isFormData: boolean,
) => {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url, true);
    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable && event.total > 0) {
        uploadProgress.value = Math.round((event.loaded / event.total) * 100);
      }
    });
    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        uploadProgress.value = 100;
        resolve();
      } else {
        reject(new Error(`upload failed: ${xhr.status}`));
      }
    });
    xhr.addEventListener('error', () =>
      reject(new Error('upload failed: network')),
    );
    xhr.addEventListener('abort', () =>
      reject(new Error('upload failed: aborted')),
    );
    if (uploadHeaders && typeof uploadHeaders === 'object') {
      for (const [key, value] of Object.entries(uploadHeaders)) {
        if (value === undefined || value === null) continue;
        const lower = key.toLowerCase();
        if (lower === 'cookie') continue;
        if (isFormData && lower === 'content-type') continue;
        xhr.setRequestHeader(key, String(value));
      }
    }
    xhr.send(body);
  });
};

const uploadDirect = async (file: File) => {
  const stopUnsupportedError = onApiError(
    (info) =>
      info.url.includes('/sys/fileInfo/initiateDirectUpload') &&
      info.msg === '当前存储平台不支持直传',
  );
  let initData: any;
  try {
    initData = await initiateDirectUpload({
      contentType: file.type || 'application/octet-stream',
      objectType: props.objectType,
      originalFilename: file.name,
      size: file.size,
    });
  } catch (error: any) {
    if (
      error?.data?.msg === '当前存储平台不支持直传' ||
      error?.msg === '当前存储平台不支持直传'
    ) {
      return 'fallback' as const;
    }
    throw error;
  } finally {
    stopUnsupportedError();
  }

  const fileInfoId = initData?.fileInfoId;
  if (!fileInfoId) {
    message.error($t('component.upload.uploadFailed', { name: file.name }));
    return undefined;
  }
  try {
    if (!initData?.uploadUrl) {
      throw new Error('invalid direct upload url');
    }
    isUploading.value = true;
    uploadProgress.value = 0;
    const uploadHeaders = initData.uploadHeaders || {};
    const method = String(initData.uploadMethod || 'PUT').toUpperCase();
    if (method === 'PUT') {
      await xhrDirectUpload(
        'PUT',
        initData.uploadUrl,
        file,
        uploadHeaders,
        false,
      );
    } else if (method === 'POST') {
      const formData = new FormData();
      const fields = initData.uploadFields || {};
      for (const [key, value] of Object.entries(fields)) {
        if (value === undefined || value === null) continue;
        formData.append(
          key,
          typeof value === 'string' ? value : JSON.stringify(value),
        );
      }
      formData.append(initData.fileFieldName || 'file', file, file.name);
      await xhrDirectUpload(
        'POST',
        initData.uploadUrl,
        formData,
        uploadHeaders,
        true,
      );
    } else {
      throw new Error(`unsupported direct upload method: ${method}`);
    }
    const completeRes = await completeDirectUpload({ fileInfoId });
    const doneId = completeRes?.fileInfoId ?? fileInfoId;
    return {
      uid: doneId,
      name: file.name,
      response: { data: { fileInfoId: doneId } },
    };
  } catch (error) {
    try {
      await abortDirectUpload({ fileInfoId }, { responseReturn: 'body' });
    } catch {
      // 尽力清理 pending，不覆盖原始上传错误
    }
    message.error($t('component.upload.uploadFailed', { name: file.name }));
    throw error;
  } finally {
    isUploading.value = false;
    uploadProgress.value = 0;
    totalChunks.value = 0;
  }
};

const _getFileInfoByIds = (val: string | string[] | undefined) => {
  if (!val) return;
  getFileInfoByIds({
    fileInfoIds: val,
  }).then((res) => {
    fileList.value = (res || []).map((item: any) => {
      return {
        ...item,
        url:
          props.listType === 'text'
            ? item.previewUrl || item.fullUrl || item.url
            : item.fullUrl || item.url,
      };
    });
  });
};
const mValue = computed({
  get() {
    return props.value;
  },
  set(val) {
    emits('update:modelValue', val);
  },
});
const mHeaders = {
  Authorization: `Bearer ${accessStore.accessToken}`,
  ...props.headers,
};
const handleChange = (info: UploadChangeParam) => {
  if (info.file.status === 'done') {
    // 更新file-list当前file的uid
    fileList.value = fileList.value.map((item) => {
      if (item.uid === info.file.uid) {
        return {
          ...item,
          uid: info.file.response.data.fileInfoId,
        };
      }
      return item;
    });
    mValue.value = fileList.value
      .map((item) => {
        return item.uid;
      })
      .join(props.separator);
  } else if (info.file.status === 'error') {
    message.error(`${info.file.name} file upload failed.`);
  }

  if (props.accept) {
    const acceptedTypes = props.accept.split(',').map((type) => type.trim());
    const fileExtension = `.${info.file.name.split('.').pop()?.toLowerCase()}`;
    if (!acceptedTypes.includes(fileExtension)) {
      // 清除fileList中的无效文件
      fileList.value = fileList.value.filter(
        (item) => item.uid !== info.file.uid,
      );
    }
  }
};
const handleRemove = (file: any) => {
  mValue.value = fileList.value
    .filter((item: any) => item.uid !== file.uid)
    .map((item: any) => item.uid)
    .join(props.separator);
  return true;
};
const appendUploadedFile = (result: any) => {
  fileList.value = [
    ...fileList.value,
    {
      ...result,
      status: 'done',
    },
  ];
  mValue.value = fileList.value.map((item) => item.uid).join(props.separator);
};

const runMultipartUpload = async (file: File) => {
  try {
    const result = await uploadMultipart(file);
    if (Object.keys(result).length === 0) {
      message.error($t('component.upload.chunkFailed'));
      return Upload.LIST_IGNORE;
    }
    // 手动更新fileList和value
    appendUploadedFile(result);
    return Upload.LIST_IGNORE; // 返回false阻止后续action上传
  } catch {
    return Upload.LIST_IGNORE;
  }
};

const beforeUpload = async (file: File) => {
  // 文件大小校验（maxSize 单位MB）
  if (file.size / 1024 / 1024 > props.maxSize) {
    message.error(
      $t('component.upload.maxSizeExceeded', {
        size: props.maxSize,
      }),
    );
    return Upload.LIST_IGNORE;
  }

  // 文件类型验证
  if (props.accept) {
    const acceptedTypes = props.accept.split(',').map((type) => type.trim());
    const fileExtension = `.${file.name.split('.').pop()?.toLowerCase()}`;
    if (!acceptedTypes.includes(fileExtension)) {
      message.error(
        $t('component.upload.acceptOnly', { accept: props.accept }),
      );
      return Upload.LIST_IGNORE;
    }
  }

  if (props.directUpload) {
    try {
      const result = await uploadDirect(file);
      if (result === 'fallback') {
        return props.multipart ? runMultipartUpload(file) : true;
      }
      if (!result) return Upload.LIST_IGNORE;
      appendUploadedFile(result);
      return Upload.LIST_IGNORE;
    } catch {
      return Upload.LIST_IGNORE;
    }
  }

  // 分片上传
  if (props.multipart) {
    return runMultipartUpload(file);
  }

  return true; // 非分片上传保持原逻辑
};
watch(
  () => props.value,
  (val) => {
    if (!(val || '').includes('vc-upload')) {
      _getFileInfoByIds(val);
    }
  },
);
onMounted(() => {
  _getFileInfoByIds(props.value);
});
</script>
<template>
  <Upload
    v-model:file-list="fileList"
    v-bind="bindProps"
    :action="action"
    :disabled="disabled"
    :headers="mHeaders"
    :list-type="listType"
    :max-count="maxCount"
    :before-upload="beforeUpload"
    :data="{
      objectType: props.objectType,
      ...data,
    }"
    @change="handleChange"
    @remove="handleRemove"
    @preview="handleItemPreview"
  >
    <template #default>
      <Icon
        v-if="listType === 'picture-card'"
        :size="24"
        icon="ant-design:plus-outlined"
      />
      <Button v-else :loading="isUploading">
        {{
          isUploading
            ? $t('component.upload.uploading')
            : $t('component.upload.uploadFile')
        }}
        <template #icon>
          <Icon icon="ant-design:cloud-upload-outlined" />
        </template>
      </Button>
    </template>
    <template v-for="item in Object.keys($slots)" #[item]="scopedData">
      <slot :name="item" v-bind="scopedData || {}"></slot>
    </template>
  </Upload>
  <FilePreview
    v-model:open="previewState.open"
    :external-preview-url="previewState.externalPreviewUrl"
    :file-info-id="previewState.fileInfoId"
    :url="previewState.url"
    :filename="previewState.filename"
  />
  <!-- 分片上传进度展示 -->
  <div v-if="isUploading" class="upload-progress">
    <div class="progress-info">
      <span>{{
        $t('component.upload.progress', { progress: uploadProgress })
      }}</span>
      <span v-if="totalChunks > 0">{{
        $t('component.upload.chunkStatus', {
          current: currentChunk,
          total: totalChunks,
        })
      }}</span>
    </div>
    <div class="progress-bar-container">
      <div class="progress-bar" :style="{ width: `${uploadProgress}%` }"></div>
    </div>

    <!-- 分片详情进度 -->
    <div v-if="totalChunks > 1" class="chunks-progress">
      <div
        v-for="(_, index) in totalChunks"
        :key="index"
        class="chunk-item"
        :class="{ completed: index < currentChunk }"
      ></div>
    </div>
  </div>
</template>
<style scoped>
.upload-progress {
  width: 100%;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 12px;
  color: #666;
}

.progress-bar-container {
  height: 6px;
  overflow: hidden;
  background-color: #f5f5f5;
  border-radius: 3px;
}

.progress-bar {
  height: 100%;
  background-color: #1890ff;
  transition: width 0.3s;
}

.chunks-progress {
  display: flex;
  gap: 2px;
  margin-top: 8px;
}

.chunk-item {
  flex: 1;
  height: 4px;
  background-color: #e8e8e8;
  border-radius: 2px;
}

.chunk-item.completed {
  background-color: #52c41a;
}
</style>
