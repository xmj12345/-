/**
 * table查询数据格式化
 * @param params 查询参数
 * @param sort 排序参数
 */
export function getParams(params: any, sort: any): any {
    function getOrder(obj: any): any {
        for(const key in obj) {
            const temp: any = {
                order_by_field: key
            };
            if (obj[key] == "ascend") {
                temp.order_by_type = "asc";
            } else {
                temp.order_by_type = "desc";
            }
            return temp;
        }
        return {};
    }

    params.pageNo = params.current || 1;
    params.pageSize = params.pageSize || 10;

    delete params.current;
    return Object.assign(params, getOrder(sort));
}

/**
 * 获取分页
 * @param params 参数
 * @param sort 排序
 * @param request 请求
 */
export async function getData(params: any, sort: any, request: any): Promise<any> {
    const fetchParams = getParams(params, sort)
    const res = await request({
        body: {
            ...fetchParams
        }
    });
    const responseData = Array.isArray(res.data)
        ? res.data
        : (res.data?.records || res?.data?.list || []);
    return {
        data: responseData,
        success: res.code === 200,
        total: res.data.total,
    };
}