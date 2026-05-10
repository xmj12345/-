import React, { useRef, useState} from 'react';
import Body from "@/components/body";
import {ActionType, ProTable} from "@ant-design/pro-components";
import {Title} from "@/components";
import {App, Button, Drawer, message, ModalFuncProps, ModalProps} from "antd";
import {getData} from "@/util/page";

import {allowVideo, getUserList} from "@/service/userList";
import {ExclamationCircleOutlined} from "@ant-design/icons";
import {allowRecord, exportDetailList, getDetailList, getLiveList} from "@/service/analyticsFF";


export default (): React.ReactNode => {
    const actionRef = useRef<ActionType>(null);

    /**
     * @param pagination 分页参数
     */
    const [pagination, setPagination] = useState({
        pageNo: 1,
        pageSize: 10,
    });
    const [pagination1, setPagination1] = useState({
        pageNo: 1,
        pageSize: 10,
    });





    const column: any = [
        {
            title: '直播ID',
            dataIndex: 'id',
            hideInSearch: true,

        },
        {
            title: '直播码',
            dataIndex: 'roomCode',
        },
        {
            title: '开播账号',
            dataIndex: 'anchorUsername',
        },
        {
            title: '手机号码',
            dataIndex: 'anchorPhone',
        },
        {
            title: '直播间名称',
            dataIndex: 'title',

        },
        {
            title: '开播类型',
            dataIndex: 'liveType',
            valueEnum: {
                1: '直播',
                2: '伪直播',
            },
            render:(_:any,record:any)=>{
                return record?.liveType == 1 ? "直播" : "伪直播"
            },
        },
        {
            title: '开播时间',
            dataIndex: 'startTime',
            hideInSearch: true,
        },
        {
            title: '下播时间',
            dataIndex: 'endTime',
            hideInSearch: true,
        },
        {
            title: '直播时长(分钟)',
            dataIndex: 'time',
            hideInSearch: true,
        },
        {
            title: '观众人数',
            dataIndex: 'watchCount',
            hideInSearch: true,
        },
        {
            title: '允许回放',
            dataIndex: 'recordFlag',
            render:(_:any,record:any)=>{
                return <a style={{color:"#3b6df6"}} onClick={()=>allowClick(record)}>{record?.recordFlag == 0 ? "否" : "是"}</a>
            },
            hideInSearch: true,
        },
        {
            title: '消耗流量(CDN-GB)',
            dataIndex: 'flow',
            hideInSearch: true,
        },
        {
            title: '操作',
            hideInSearch: true,
            render:(_:any,record:any)=>{
                return <a style={{color:"#3b6df6"}} onClick={()=>drawOpens(record)}>查看</a>
            },
        },
    ];


    const {modal} = App.useApp()

    // 是否允许回放
    const [deleteBtn,setDeleteBtn] = useState(false)
    const allowClick = async(val:any)=>{

        modal?.confirm({
            title: val?.recordFlag == 0 ? '确定允许该直播回放吗?' : '确定禁止该直播回放吗?',
            content: val?.recordFlag == 0 ? '允许后直播将可以进行回放' : '禁止后直播将无法进行回放',
            icon: <ExclamationCircleOutlined/>,
            okType: 'primary',
            loading: deleteBtn,
            onOk: async () => {
                setDeleteBtn(true)
                await allowRecord({
                    body: {
                        roomId: val?.id,
                        recordFlag:val?.recordFlag == 0 ? 1 : 0
                    },
                    onSuccess: (res: any) => {
                        message?.success(res.msg)
                        actionRef.current?.reload()
                    },
                    onFail: (err: any) => {
                        message?.error(err.msg)
                    },
                    onFinally: () => {
                        setDeleteBtn(false)
                    }
                })
            }
        } as ModalProps as ModalFuncProps)
    }

    /**
     * @param drawerOpen 抽屉是否打开
     */
    const [drawerOpen,setDrawerOpen] = useState(false)
    const [detailData,setDetailData] = useState()
    const [dataList,setDataList] = useState<any>()

    const drawOpens = async (val:any)=>{
        await getDetailList({
            body: {
                roomId: val?.id,
                pageNo: pagination1.pageNo,
                pageSize: pagination1.pageSize,
            },
            onSuccess: (res: any) => {
                setDataList(val)
                setDrawerOpen(true)
                setDetailData(res?.data?.list)
            },
            onFail: (err: any) => {
                message?.error(err.msg)
            },
        })
    }

    // 导出
    const exportBtn = async()=>{
        await exportDetailList({
            onSuccess: (res: any) => {
                if (res?.data) {
                    const blob = new Blob([res.data], { type: 'text/csv;charset=utf-8;' });
                    const link = document.createElement('a');
                    const url = URL.createObjectURL(blob);
                    link.setAttribute('href', url);
                    link.setAttribute('download', `${dataList?.title}_观众数据_${new Date().toISOString().split('T')[0]}.csv`);
                    link.style.visibility = 'hidden';
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    message.success('导出成功');
                } else {
                    message.success(res.msg || '导出成功');
                }
            },
            onFail: (err: any) => {
                message?.error(err.msg);
            },
        },dataList?.id)
    }



    return (
        <Body>
            <ProTable
                form={{autoFocusFirstInput: false}}
                headerTitle={<Title>直播列表</Title>}
                actionRef={actionRef}
                rowKey={'id'}
                style={{overflowX: "auto", whiteSpace: "nowrap"}}
                scroll={{x: true}}
                columns={column}
                defaultSize={"small"}
                request={async (params: any, sort: any) => {
                    return await getData(params, sort, getLiveList);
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
            <Drawer

                open={drawerOpen}
                destroyOnHidden={true}
                forceRender={true}
                onClose={() => {
                    setDrawerOpen(false);
                }}
                width="100%"
                footer={null}
            >
                <div style={{padding: '20px'}}>
                    <div style={{display: 'flex', alignItems: 'center', marginBottom: '20px'}}>
                        <span style={{margin: '0 20px'}}>【{dataList?.id}】 {dataList?.title} | 直播数据明细</span>
                    </div>
                    
                    <div style={{background: '#f5f5f5', padding: '20px', borderRadius: '8px', marginBottom: '20px'}}>
                        <div style={{display: 'flex', flexWrap: 'wrap', gap: '20px'}}>
                            <div>
                                <span style={{fontWeight: 'bold'}}>开播权限：</span>
                                <span>{dataList?.anchorUsername} ({ dataList?.anchorPhone})</span>
                            </div>
                            <div>
                                <span style={{fontWeight: 'bold'}}>直播码：</span>
                                <span>{dataList?.roomCode}</span>
                            </div>
                            <div>
                                <span style={{fontWeight: 'bold'}}>开播类型：</span>
                                <span>{dataList?.liveType == 1 ? "直播" : "伪直播"}</span>
                            </div>
                            <div>
                                <span style={{fontWeight: 'bold'}}>是否回放：</span>
                                <span>{dataList?.recordFlag == 0 ? "否" : "是"}</span>
                            </div>
                            <div>
                                <span style={{fontWeight: 'bold'}}>消耗流量(CDN)：</span>
                                <span>{dataList?.flow}GB</span>
                            </div>
                            <div>
                                <span style={{fontWeight: 'bold'}}>开播时段：</span>
                                <span>{dataList?.startTime} - {dataList?.endTime}({dataList?.time}分钟)</span>
                            </div>

                            {dataList?.recordFlag == 1 && <div>
                                <span style={{fontWeight: 'bold'}}>内容素材：</span>
                                <a style={{color: '#3b6df6'}}>点击播放</a>
                            </div>}

                        </div>
                    </div>


                    <ProTable
                        headerTitle={<Title>观众参与数据明细</Title>}

                        rowKey={'id'}
                        style={{overflowX: "auto", whiteSpace: "nowrap"}}
                        scroll={{x: true}}
                        toolBarRender={() => [
                            <Button type="primary" onClick={exportBtn}>
                                导出
                            </Button>,

                        ]}
                        columns={[
                            {
                                title: '用户ID',
                                dataIndex: 'uid',
                                hideInSearch: true,
                            },
                            {
                                title: '手机号码',
                                dataIndex: 'phone',
                            },
                            {
                                title: '用户昵称',
                                dataIndex: 'nickname',
                            },
                            {
                                title: '首次进入时间',
                                dataIndex: 'firstEnterTime',
                                hideInSearch: true,
                            },
                            {
                                title: '最后退出时间',
                                dataIndex: 'lastExitTime',
                                hideInSearch: true,
                            },
                            {
                                title: '有效观看时长(分钟)',
                                dataIndex: 'viewTime',
                                hideInSearch: true,
                            },
                            {
                                title: '累计积分',
                                dataIndex: 'pointSum',
                                hideInSearch: true,
                            },
                            {
                                title: '奖励积分',
                                dataIndex: 'pointReward',
                                hideInSearch: true,
                            },
                            {
                                title: 'IP地址',
                                dataIndex: 'ipCode',
                                hideInSearch: true,
                            },
                            {
                                title: 'IP归属地区',
                                dataIndex: 'ipAddress',
                                hideInSearch: true,
                            },
                        ]}
                        dataSource={detailData}
                        pagination={{
                            current: pagination1.pageNo,
                            pageSize: pagination1.pageSize,
                            pageSizeOptions: ['10', '20', '50', '100', '500'],
                            showSizeChanger: true,
                            onChange: (page, pageSize) => {
                                setPagination1({pageNo: page, pageSize});
                            },
                        }}
                        search={false}
                        options={false}
                    />
                </div>
            </Drawer>
        </Body>
    );
};