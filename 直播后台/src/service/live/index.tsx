import { get, post} from "@/util/request";
import {API} from "../../../typings";
// 获取直播列表
export async function getLiveList(params: API.RequestParams = {}) {
    return post("/back/live/getLiveList", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}
// 创建直播间
export async function createLives(params: API.RequestParams = {}) {
    return post("/back/live/createLive", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 获取直播间配置
export async function getLiveConfig(params: API.RequestParams = {}) {
    return get("/back/live/new/config/getLiveRoomConfig", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}
// 添加修改直播间配置
export async function addOrUpdateLiveConfig(params: API.RequestParams = {}) {
    return post("/back/live/new/config/updateLiveRoomConfig", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 查看直播详情

export async function getDetailLists(params: API.RequestParams = {}) {
    return get(`/back/live/getLiveDetail/${params?.body?.roomId}`, params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 热度 back/live/getLiveStatDetail/{roomId}

export async function getStatDetailLists(params: API.RequestParams = {}) {
    return get(`/back/live/getLiveStatDetail/${params?.body?.roomId}`, params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}
// 直播观众趋势图 /back/live/getLiveUserTrend/{roomId}

export async function getUserTrendLists(params: API.RequestParams = {}) {
    return get(`/back/live/getLiveUserTrend/${params?.body?.roomId}`, params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 观众时长分析

export async function getUserMarketAnalysisLists(params: API.RequestParams = {}) {
    return get(`/back/live/getLiveUserMarketAnalysis/${params?.body?.roomId}`, params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 观众来源

export async function getUserSourceLists(params: API.RequestParams = {}) {
    return get(`/back/live/getLiveUserSource/${params?.body?.roomId}`, params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 观众评论

export async function getUserCommentLists(params: API.RequestParams = {}) {
    return get(`/back/live/getLiveUserCommentRank/${params?.body?.roomId}`, params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 观众详细数据

export async function getUserDetailLists(params: API.RequestParams = {}) {
    return post(`/back/live/getLiveDetailUserList`, params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 观众详细数据导出

export async function getUserDetailExportLists(params: API.RequestParams = {}) {
    return get(`/back/live/user/export/${params?.body?.roomId}`, params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}



// 获取直播间配置数据

export async function getLiveConfigData(params: API.RequestParams = {}) {
    return get(`/back/live/getLiveConfigData/${params?.body?.roomId}`, params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 保存直播间配置数据

export async function saveLiveConfigData(params: API.RequestParams = {}) {
    return post(`/back/live/updateLiveConfigData`, params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 分页获取评论审核列表

export async function getCommentList(params: API.RequestParams = {}) {
    return post(`/back/live/getLiveCommentList`, params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 审核评论

export async function auditComment(params: API.RequestParams = {}) {
    return post(`/back/live/allowLiveComment`, params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 分页获取奖励积分列表

export async function getRewardList(params: API.RequestParams = {}) {
    return post(`/back/live/getLiveIntegralRewardList`, params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 获取发放进度

export async function getRewardProgress(params: API.RequestParams = {}) {
    return get(`/back/live/getLiveIntegralRewardProgress/${params?.body?.roomId}`, params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}
// 验证选择素材

export async function validateMaterial(params: API.RequestParams = {}) {
    return post(`/back/live/room/market/material/video/check`, params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 开播

export async function startLive(params: API.RequestParams = {}) {
    return post(`/back/live/allowStartLive/${params?.body?.roomId}`, params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 下播

export async function stopLive(params: API.RequestParams = {}) {
    return post(`/back/live/allowStopLive/${params?.body?.roomId}`, params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}



