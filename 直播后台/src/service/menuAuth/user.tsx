import {del, get, post, put} from "@/util/request";
import {API} from "../../../typings";
// 获取用户列表
export async function getUserList(params: API.RequestParams = {}) {
    return get("/sys/user/list", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}
// 添加用户
export async function addUserS(params: API.RequestParams = {}) {
    return post("/sys/user/save", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 获取用户详情
export async function getUserDetail(params: API.RequestParams = {},id:any) {
    return get(`/sys/user/info/${id}`, params?.body, params?.onSuccess, params?.onFail, params?.onFinally );
}
// 修改用户 /sys/user/updatePass
export async function updateUserS(params: API.RequestParams = {}) {
    return put("/sys/user/update", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}
// 修改密码
export async function updatePassword(params: API.RequestParams = {}) {
    return post("/sys/user/updatePass", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}
// 重置密码 /
export async function resetPassword(params: API.RequestParams = {},id:any) {
    return post(`/sys/user/repassword/${id}`, params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 删除用户
export async function deleteUserS(params: API.RequestParams = {},id:any) {
    return post(`/sys/user/delete/${id}`, params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}

// 分配角色
export async function fenPeiRole(params: API.RequestParams = {},id:any,roleId:any) {
    return post(`/sys/user/role/${id}/${roleId}`, params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}