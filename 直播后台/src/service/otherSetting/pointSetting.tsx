import { get, post} from "@/util/request";
import {API} from "../../../typings";
// 获取积分规则
export async function getPointRule(params: API.RequestParams = {}) {
    return get("/back/live/config/getPointConfig", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 配置积分规则
export async function setPointRule(params: API.RequestParams = {}) {
    return post("/back/live/config/setPointConfig", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}



