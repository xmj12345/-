import React, {useEffect, useRef, useState} from 'react';
import Body from "@/components/body";
import {ActionType, ProTable} from "@ant-design/pro-components";
import {Title} from "@/components";
import {
    App,
    Button,
    Drawer,
    Dropdown,
    Form,
    Input,
    InputNumber,
    message,
    Modal,
    ModalFuncProps,
    ModalProps,
    Select
} from "antd";
import {getData} from "@/util/page";

import {DownOutlined, ExclamationCircleOutlined} from "@ant-design/icons";
import {
    addPoint,
    deleteMaterial,
    getMaterialList,
    getMaterialUse, getPointCount,
    getPointDetail,
    getPointList, getUserPointDetail,
    renameMaterial
} from "@/service/marketing";


export default (): React.ReactNode => {
    const actionRef = useRef<ActionType>(null);

    /**
     * @param pagination 分页参数
     */
    const [pagination, setPagination] = useState({
        pageNo: 1,
        pageSize: 10,
    });
    const [referenceOpen, setReferenceOpen] = useState(false);
    const [referencePagination, setReferencePagination] = useState({
        pageNo: 1,
        pageSize: 10,
    });

    const {message} = App.useApp()
    // 积分类型
    const [pointTypeList, setPointTypeList] = useState<any[]>([])
    // 积分发放数量
    const [pointCount, setPointCount] = useState<any>({})



    const getPointType = async () => {
         await getPointDetail({
            onSuccess:(res:any)=>{
                setPointTypeList(res?.data?.map((i:any)=>({
                    label: i?.pointTypeName,
                    value: i?.pointType,
                })) )
            },
             onFail:(err:any)=>{
                 message?.error(err?.msg)
             },
         });
    }
    const getPointCountData = async () => {
        await getPointCount({
            onSuccess:(res:any)=>{
                setPointCount(res?.data )
            },
            onFail:(err:any)=>{
                message?.error(err?.msg)
            },
        });
    }


    useEffect(() => {
        getPointType()
        getPointCountData()
    }, []);





    const column: any = [
        {
            title: '动态名称',
            dataIndex: 'pointType',
            valueType: 'select',
            hideInTable: true,
            fieldProps: {
                options: pointTypeList,
                placeholder: '请选择动态名称',
                allowClear: true,
                showSearch: true,
                filterOption: (input: string, option: any) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase()),
                optionFilterProp: 'label'
            }
        },
        {
            title: '用户ID',
            dataIndex: 'inviteCode',
            hideInSearch: true,
        },
        {
            title: '手机号码',
            dataIndex: 'phone',
        },
        {
            title: '用户昵称',
            dataIndex: 'nickname',
            hideInSearch: true,
        },
        {
            title: '事件动态',
            dataIndex: 'pointStatus',
            valueEnum: {
                1: '增加 ',
                2: '核销',
            },
            render:(_:any,record:any)=>{
                return record?.pointStatus == 1 ? "增加" : "核销"
            },
        },

        {
            title: '积分数量',
            dataIndex: 'point',
            hideInSearch: true,
        },
        {
            title: '动态名称',
            dataIndex: 'pointTypeName',
            hideInSearch: true,
        },
        {
            title: '事件时间',
            dataIndex: 'gmtCreate',
            hideInSearch: true,
        },
        {
            title: '操作',
            hideInSearch: true,
            render:(_:any,record:any)=>{
                return (
                        <a style={{color: '#1890FF'}} onClick={()=>queryUser(record?.phone)}>查询</a>

                )
            },
        },

    ];


    /**
     * 查询用户积分详情
     */
    const [userPointDetail, setUserPointDetail] = useState<any>(null)
    const [queryModalOpen, setQueryModalOpen] = useState(false)
    const [actionType, setActionType] = useState<any>()
    const [pointNum, setPointNum] = useState<number>(0)

    const queryUser = async (val:any)=>{
        await getUserPointDetail({
            body: {
                phone: val,
            },
            onSuccess: (res: any) => {
                setUserPointDetail(res?.data)
                setQueryModalOpen(true)
            },
            onFail: (err: any) => {
                message?.error(err.msg)
            },
        })
    }

    const handleConfirm = async() => {
        message?.success(`已${actionType === 'add' ? '增加' : '扣减'}${pointNum}积分`)

        await addPoint({
            body:{
                userId: userPointDetail?.userId,
                pointStatus: actionType,
                pointNum: pointNum,
            },
            onSuccess:(res:any)=>{
                message?.success(res?.msg)
                actionRef?.current?.reload()
                setActionType(undefined)
                setPointNum(0)
            },
            onFail:(err:any)=>{
                message?.error(err?.msg)
            },
            onFinally:()=>{
                setQueryModalOpen(false)

            }
        })
    }






    return (
        <Body>
            {/* 统计数据区域 */}
            <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '16px', padding: '16px', backgroundColor: '#fff', borderRadius: '8px'}}>
                <div style={{flex: 1, textAlign: 'center'}}>
                    <div style={{fontSize: '12px', color: '#999', marginBottom: '8px'}}>积分发放数量(今日/昨日/近7日/近30日)</div>
                    <div style={{fontSize: '18px', fontWeight: 'bold', color: '#52c41a'}}>
                        {pointCount?.todayCount || 0}/{pointCount?.yesterdayCount || 0}/{pointCount?.weekCount || 0}/{pointCount?.monthCount || 0}
                    </div>
                </div>
                <div style={{flex: 1, textAlign: 'center'}}>
                    <div style={{fontSize: '12px', color: '#999', marginBottom: '8px'}}>积分核销扣减数量(今日/昨日/近7日/近30日)</div>
                    <div style={{fontSize: '18px', fontWeight: 'bold', color: '#ff4d4f'}}>
                         {pointCount?.todayReduceCount || 0}/{pointCount?.yesterdayReduceCount || 0}/{pointCount?.weekReduceCount || 0}/{pointCount?.monthReduceCount || 0}
                    </div>
                </div>
                <div style={{flex: 1, textAlign: 'center'}}>
                    <div style={{fontSize: '12px', color: '#999', marginBottom: '8px'}}>积分发放总量</div>
                    <div style={{fontSize: '18px', fontWeight: 'bold', color: '#52c41a'}}>
                        {pointCount?.totalCount || 0}
                    </div>
                </div>
                <div style={{flex: 1, textAlign: 'center'}}>
                    <div style={{fontSize: '12px', color: '#999', marginBottom: '8px'}}>积分核销扣减总量</div>
                    <div style={{fontSize: '18px', fontWeight: 'bold', color: '#ff4d4f'}}>
                        {pointCount?.totalReduceCount || 0}
                    </div>
                </div>
                <div style={{flex: 1, textAlign: 'center'}}>
                    <div style={{fontSize: '12px', color: '#999', marginBottom: '8px'}}>未核销扣减总量</div>
                    <div style={{fontSize: '18px', fontWeight: 'bold', color: '#333'}}>
                        {((pointCount?.totalCount || 0) - (pointCount?.totalReduceCount || 0)) || 0}
                    </div>
                </div>
            </div>

            <ProTable
                form={{autoFocusFirstInput: false}}
                headerTitle={<Title>积分列表</Title>}
                actionRef={actionRef}
                rowKey={'id'}
                style={{overflowX: "auto", whiteSpace: "nowrap"}}
                scroll={{x: true}}
                columns={column}
                defaultSize={"small"}
                request={async (params: any, sort: any) => {
                    return await getData(params, sort, getPointList);
                }}
                search={{
                    labelWidth: 'auto',
                    span: 8,
                }}
                pagination={{
                    current: pagination.pageNo,
                    pageSize: pagination.pageSize,
                    pageSizeOptions: ['10', '20', '50', '100', '500'],
                    showSizeChanger: true,
                    onChange: (page, pageSize) => {
                        setPagination({pageNo: page, pageSize});
                    },
                }}
            />




            <Modal
                title={<Title>积分管理</Title>}
                open={queryModalOpen}
                onCancel={() => {
                    setQueryModalOpen(false)
                    setActionType('')
                    setPointNum(0)
                }}
                footer={null}
                width={800}
            >
                {userPointDetail && (
                    <>
                        {/* 用户信息表格 */}
                        <table style={{width: '100%', borderCollapse: 'collapse', marginBottom: '20px'}}>
                            <thead>
                                <tr style={{backgroundColor: '#f5f5f5'}}>
                                    <th style={{border: '1px solid #ddd', padding: '8px', textAlign: 'left', fontSize: '14px'}}>用户ID</th>
                                    <th style={{border: '1px solid #ddd', padding: '8px', textAlign: 'left', fontSize: '14px'}}>手机号码</th>
                                    <th style={{border: '1px solid #ddd', padding: '8px', textAlign: 'left', fontSize: '14px'}}>用户昵称</th>
                                    <th style={{border: '1px solid #ddd', padding: '8px', textAlign: 'left', fontSize: '14px'}}>用户积分</th>
                                    <th style={{border: '1px solid #ddd', padding: '8px', textAlign: 'left', fontSize: '14px'}}>最近IP(地区)</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td style={{border: '1px solid #ddd', padding: '8px'}}>{userPointDetail.inviteCode}</td>
                                    <td style={{border: '1px solid #ddd', padding: '8px'}}>{userPointDetail.phone}</td>
                                    <td style={{border: '1px solid #ddd', padding: '8px'}}>{userPointDetail.nickName}</td>
                                    <td style={{border: '1px solid #ddd', padding: '8px'}}>{userPointDetail.point}</td>
                                    <td style={{border: '1px solid #ddd', padding: '8px'}}>{userPointDetail.ip}({userPointDetail.ipAddress})</td>
                                </tr>
                            </tbody>
                        </table>

                        {/* 操作区域 */}
                        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                            <div style={{display: 'flex', alignItems: 'center'}}>
                                <span style={{marginRight: '12px'}}>为该用户</span>
                                <Select
                                    style={{width: 120, marginRight: '12px'}}
                                    placeholder="请选择"
                                    value={actionType}
                                    onChange={(value: string) => setActionType(value)}
                                    options={pointTypeList}
                                />
                                <InputNumber
                                    style={{width: 120, marginRight: '8px'}}
                                    placeholder="请输入数字"
                                    value={pointNum}
                                    onChange={(value) => setPointNum(value || 0)}
                                    min={1}
                                />
                                <span>积分</span>
                            </div>
                            <Button
                                type="primary"
                                onClick={handleConfirm}
                                disabled={!actionType || pointNum <= 0}
                            >
                                确定
                            </Button>
                        </div>
                    </>
                )}
            </Modal>

        </Body>
    );
};