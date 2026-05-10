import { get, post} from "@/util/request";
import {API} from "../../../typings";
// 获取直播列表
export async function getLiveList(params: API.RequestParams = {}) {
    return post("/back/live/getLiveList", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 是否允许回放
export async function allowRecord(params: API.RequestParams = {}) {
    return post("/back/live/allowPlayback", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 获取明细
export async function getDetailList(params: API.RequestParams = {}) {
    return post("/back/live/getLiveDetailUserList", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 导出明细
export async function exportDetailList(params: API.RequestParams = {}, roomId: any) {
    return get(`/back/live/user/export/${roomId}`, params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

