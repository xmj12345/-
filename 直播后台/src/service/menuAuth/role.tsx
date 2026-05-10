import {del, get, post, put} from "@/util/request";
import {API} from "../../../typings";
// 获取角色
export async function getUser(params: API.RequestParams = {}) {
    return get("/sys/role/list", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}
// 添加角色
export async function userAdd(params: API.RequestParams = {}) {
    return post("/sys/role/save", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}
// 获取角色信息
export async function getUserInfoRole(params: API.RequestParams = {},id:any) {
    return get(`/sys/role/info/${id}`, params?.body, params?.onSuccess, params?.onFail, params?.onFinally );
}
// 删除角色
export async function delUser(params: API.RequestParams = {},id:any) {
    return del(`/sys/role/delete/${id}`, params?.body, params?.onSuccess, params?.onFail, params?.onFinally)
}
// 编辑角色
export async function userUpdate(params: API.RequestParams = {}) {
    return post("/sys/role/update", params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}
// 分配权限
export async function fenPeiRole(params: API.RequestParams = {},roleId:any) {
    return post(`/sys/role/perm/${roleId}`, params?.body, params?.onSuccess, params?.onFail, params?.onFinally);
}