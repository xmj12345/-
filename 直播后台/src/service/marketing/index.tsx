import { get, post} from "@/util/request";
import {API} from "../../../typings";
// 获取素材列表
export async function getMaterialList(params: API.RequestParams = {}) {
    return post("/back/live/room/market/material/list", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 删除素材
export async function deleteMaterial(params: API.RequestParams = {}) {
    return post("/back/live/room/market/material/delete", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}
    // 重命名素材
export async function renameMaterial(params: API.RequestParams = {}) {
    return post("/back/live/room/market/material/rename", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 引用次数
export async function getMaterialUse(params: API.RequestParams = {}) {
    return post("/back/live/room/market/material/reference/list", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}


// 积分列表
export async function getPointList(params: API.RequestParams = {}) {
    return post("/back/live/room/market/market/integral/list", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 积分类型
export async function getPointDetail(params: API.RequestParams = {}) {
    return get("/back/live/room/market/market/integral/type", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}
// 积分发放数量
export async function getPointCount(params: API.RequestParams = {}) {
    return get("/back/live/room/market/market/integral/count", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}
// 查询用户积分详情
export async function getUserPointDetail(params: API.RequestParams = {}) {
    return post("/back/live/room/market/market/integral/query", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}
// 添加积分
export async function addPoint(params: API.RequestParams = {}) {
    return post("/back/live/room/market/market/integral/add", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

