import { get, post} from "@/util/request";
import {API} from "../../../typings";
// 获取防挂机规则
export async function getAntiIdleRule(params: API.RequestParams = {}) {
    return get("/back/live/config/getPreventHangUpConfig", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 配置防挂机规则
export async function setAntiIdleRule(params: API.RequestParams = {}) {
    return post("/back/live/config/setPreventHangUpConfig", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}



