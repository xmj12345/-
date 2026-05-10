import React, { useRef, useState} from 'react';
import Body from "@/components/body";
import {ActionType, ProTable} from "@ant-design/pro-components";
import {Title} from "@/components";
import {App, message, ModalFuncProps, ModalProps} from "antd";
import {getData} from "@/util/page";

import {allowVideo, getUserList} from "@/service/userList";
import {ExclamationCircleOutlined} from "@ant-design/icons";


export default (): React.ReactNode => {
    const actionRef = useRef<ActionType>(null);

    /**
     * @param pagination 分页参数
     */
    const [pagination, setPagination] = useState({
        pageNo: 1,
        pageSize: 10,
    });



    const column: any = [
        {
            title: '用户ID',
            dataIndex: 'inviteCode',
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
            title: '用户积分',
            dataIndex: 'point',
            hideInSearch: true,
        },
        {
            title: '邀请人',
            dataIndex: 'inviteUserNickName',
            hideInSearch: true,
            render:(_:any,record:any)=>{
                return record?.inviteUserNickName + `(${record?.inviteUserCode })`
            }
        },
        {
            title: '邀请人数',
            dataIndex: 'inviteUserCount',
            hideInSearch: true,
        },
        {
            title: '允许开播',
            dataIndex: 'isAnchor',
            render:(_:any,record:any)=>{
              return <a style={{color:"#3b6df6"}} onClick={()=>allowClick(record)}>{record?.isAnchor == 0 ? "否" : "是"}</a>
            },
            hideInSearch: true,
        },
        {
            title: '累计观看时长(分钟)',
            dataIndex: 'watchTime',
            hideInSearch: true,
        },
        {
            title: '最近IP(地区)',
            render:(_:any,record:any)=>{
                return record?.loginIp + `(${record?.loginIpAddress})`
            },
            hideInSearch: true,
        },
        {
            title: '注册时间',
            dataIndex: 'createTime',
            hideInSearch: true,
        },
    ];


    const {modal} = App.useApp()
    // 是否允许开播
    const [deleteBtn,setDeleteBtn] = useState(false)
    const allowClick = async(val:any)=>{
        console.log(val)

        modal?.confirm({
            title: val?.isAnchor == 0 ? '确定允许该用户开播吗?' : '确定禁止该用户开播吗?',
            content: val?.isAnchor == 0 ? '允许后用户将可以进行直播' : '禁止后用户将无法进行直播',
            icon: <ExclamationCircleOutlined/>,
            okType: 'primary',
            loading: deleteBtn,
            onOk: async () => {
                setDeleteBtn(true)
                await allowVideo({
                    body: {
                        uid: val?.id,
                        allowLive:val?.isAnchor == 0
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


    return (
        <Body>
            <ProTable
                form={{autoFocusFirstInput: false}}
                headerTitle={<Title>用户列表</Title>}
                actionRef={actionRef}
                rowKey={'id'}
                style={{overflowX: "auto", whiteSpace: "nowrap"}}
                scroll={{x: true}}
                columns={column}
                defaultSize={"small"}
                request={async (params: any, sort: any) => {
                    return await getData(params, sort, getUserList);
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

        </Body>
    );
};