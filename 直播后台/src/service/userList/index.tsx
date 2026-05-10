import { get, post} from "@/util/request";
import {API} from "../../../typings";
// 获取用户列表
export async function getUserList(params: API.RequestParams = {}) {
    return post("/back/user/getUserList", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 允许开播
export async function allowVideo(params: API.RequestParams = {}) {
    return post("/back/user/allowStartLive", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}
