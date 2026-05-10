import React, { useRef, useState} from 'react';
import Body from "@/components/body";
import {ActionType, ProTable} from "@ant-design/pro-components";
import {Title} from "@/components";
import {App, message, ModalFuncProps, ModalProps} from "antd";
import {getData} from "@/util/page";

import {allowVideo, getUserList} from "@/service/userList";
import {ExclamationCircleOutlined} from "@ant-design/icons";
import {getCodeListList} from "@/service/otherSetting/codeList";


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
            title: '手机号',
            dataIndex: 'phone',
        },
        {
            title: '验证码',
            dataIndex: 'code',
            hideInSearch: true,
        },
        {
            title: '是否使用',
            hideInSearch: true,
            render: (_:any,record: any) => {
                return record?.isValid == 1 ? '未使用' : '已使用';
            }
        },
        {
            title: '创建时间',
            dataIndex: 'gmtCreate',
            hideInSearch: true,
        },
    ];





    return (
        <Body>
            <ProTable
                form={{autoFocusFirstInput: false}}
                headerTitle={<Title>验证码列表</Title>}
                actionRef={actionRef}
                rowKey={'id'}
                style={{overflowX: "auto", whiteSpace: "nowrap"}}
                scroll={{x: true}}
                columns={column}
                defaultSize={"small"}
                request={async (params: any, sort: any) => {
                    return await getData(params, sort, getCodeListList);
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