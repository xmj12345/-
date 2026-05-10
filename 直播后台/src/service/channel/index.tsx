import { get, post} from "@/util/request";
import {API} from "../../../typings";
// 获取频道列表
export async function getChannelList(params: API.RequestParams = {}) {
    return post("/back/live/room/market/channel/list", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 添加修改频道
export async function addOrUpdateChannel(params: API.RequestParams = {}) {
    return post("/back/live/room/market/channel/add", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 删除频道
export async function deleteChannels(params: API.RequestParams = {}) {
    return post("/back/live/room/market/channel/delete", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}


