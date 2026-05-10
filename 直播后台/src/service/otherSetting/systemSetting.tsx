import { get, post} from "@/util/request";
import {API} from "../../../typings";
// 获取系统配置
export async function getSystemConfig(params: API.RequestParams = {}) {
    return get("/back/live/new/config/getSystemImageConfig", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 上传图片
export async function uploadImage(params: API.RequestParams = {}) {
    return post("/api/file/upload", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 配置系统图片
export async function setSystemConfigImage(params: API.RequestParams = {}) {
    return post("/back/live/new/config/updateSystemImageConfig", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 检验上传app版本
export async function setSystemConfigAppVersion(params: API.RequestParams = {}) {
    return post("/back/live/new/config/checkPrereleaseVersion", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 发布新版本
export async function releaseSystemConfigAppVersion(params: API.RequestParams = {}) {
    return post("/back/live/new/config/publishNewVersion", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}
// 发布新版本
export async function releaseSystemConfigAppVersions(params: API.RequestParams = {}) {
    return post("/back/live/new/config/updateAppUrlAndName", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}


// 获取版本和下载链接
export async function getSystemConfigAppVersions(params: API.RequestParams = {}) {
    return get("/back/live/new/config/getAppUrlAndName", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}




