import { get, post} from "@/util/request";
import {API} from "../../../typings";
// 获取开播账号列表
export async function getAnchorList(params: API.RequestParams = {}) {
    return post("/back/live/config/geAnchorList", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 创建账号
export async function createAnchor(params: API.RequestParams = {}) {
    return post("/back/live/config/addAnchor", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}
// 修改密码
export async function updatePassword(params: API.RequestParams = {}) {
    return post("/back/live/config/resetPassword", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}
// 主播账号踢出
export async function kickAnchorOut(params: API.RequestParams = {}) {
    return post("/back/live/config/kickOutAnchor", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}


