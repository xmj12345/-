import { get, post} from "@/util/request";
import {API} from "../../../typings";
// 获取营销列表
export async function getMarketList(params: API.RequestParams = {}) {
    return post("/back/live/room/market/market/list", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 添加修改营销列表
export async function addOrUpdateMarket(params: API.RequestParams = {}) {
    return post("/back/live/room/market/market/add", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 删除营销列表
export async function deleteMarket(params: API.RequestParams = {}) {
    return post("/back/live/room/market/market/delete", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

