import { get, post} from "@/util/request";
import {API} from "../../../typings";
// 验证码管理
export async function getCodeListList(params: API.RequestParams = {}) {
    return post("/back/live/config/getVerifyCodeList", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}





