import React, {useRef, useState} from 'react';
import Body from "@/components/body";
import {ActionType, ProTable} from "@ant-design/pro-components";
import {Title} from "@/components";
import {Button, Dropdown, Form, Input, message, Modal} from "antd";
import {getData} from "@/util/page";


import {createAnchor, getAnchorList, kickAnchorOut, updatePassword} from "@/service/otherSetting/liveAccount";
import {DownOutlined} from "@ant-design/icons";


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
            title: '账号ID',
            dataIndex: 'id',
            hideInSearch: true,

        },
        {
            title: '开播账号',
            dataIndex: 'username',
        },
        {
            title: '手机号码',
            dataIndex: 'phone',
        },
        {
            title: '账号状态',
            dataIndex: 'liveStatus',
            valueEnum: {
                0: '闲置',
                1: '使用中',
            },
            render: (_: any, record: any) => {
                if (record?.liveStatus == 1) {
                    return <span style={{ color: '#52c41a' }}>使用中</span>;
                }
                return "闲置";
            },
        },

        {
            title: '直播间名称',
            dataIndex: 'roomName',
            hideInSearch: true,
        },
        {
            title: '直播码',
            dataIndex: 'roomCode',
            hideInSearch: true,
        },
        {
            title: '开播类型',
            dataIndex: 'liveType',
            render: (_: any, record: any) => {
                if (record?.liveStatus == 0 || !record?.roomCode) {
                    return "/";
                }
                return record?.liveType == 1 ? "直播" : "伪直播";
            },
            hideInSearch: true,
        },
        {
            title: '开播时间',
            dataIndex: 'gmtLiveStart',
            hideInSearch: true,
        },
        {
            title: '直播时长(分钟)',
            dataIndex: 'liveDuration',
            hideInSearch: true,
        },
        {
            title: '当前观众',
            dataIndex: 'currentViewer',
            hideInSearch: true,
        },
        {
            title: '累计观众',
            dataIndex: 'totalViewer',
            hideInSearch: true,
        },
        {
            title: '允许回放',
            dataIndex: 'recordFlag',
            render: (_: any, record: any) => {
                if (record?.liveStatus == 0 || !record?.roomCode) {
                    return "/";
                }
                return <a>{record?.recordFlag == 0 ? "否" : "是"}</a>;
            },
            hideInSearch: true,
        },
        // {
        //     title: '消耗流量(CDN-GB)',
        //     dataIndex: 'traffic',
        //     hideInSearch: true,
        // },
        {
            title: '操作',
            dataIndex: 'Option',
            hideInSearch: true,
            width: 80,
            editable: false,
            fixed: 'right',
            render: (_text: string, record: any) => {
                const baseItems = [
                    {
                        key: "edit",
                        label: (
                            <a style={{fontSize: "small"}} aria-disabled={record?.roomCode}  onClick={() => {
                                resetPassword(record?.id)
                            }}>
                                重置密码
                            </a>
                        )
                    },
                    {
                        key: "de",
                        label: (
                            <a style={{fontSize: "small"}} aria-disabled={record?.roomCode} onClick={() => {
                                anchorOut(record?.id)
                            }}>
                                主播账号踢出
                            </a>
                        )
                    },

                ];
                return <Dropdown menu={{
                    items: baseItems
                }} trigger={['click']} placement="bottom" arrow={true}>
                    <Button size={"small"} onClick={e => e.preventDefault()}>操
                        作 <DownOutlined/>
                    </Button>
                </Dropdown>;
            }
        },

    ];


    /**
     * 创建账号
     * @param form 表单实例
     * @param submitLoading 提交加载状态
     * @param isModalOpen 弹窗是否打开
     * @param handleCancel 取消创建账号
     */
    const [form] = Form.useForm();
    const [title, setTitle] = useState();
    const [submitLoading, setSubmitLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const handleCancel = () => {
        setIsModalOpen(false);
        setSubmitLoading(false);
        form?.resetFields()
        setTitle(undefined)
    }
    const createAccount = () => {
        setIsModalOpen(true)
    }

    const onFinish = async (values: any) => {
        console.log(values)
        let api
        if (title!== undefined) {
            api = updatePassword;
        }else{
            api = createAnchor;
        }
        setSubmitLoading(true);
        await api({
            body: values,
            onSuccess: (res: any) => {
                message?.success(res?.msg);
                actionRef?.current?.reload();
            },
            onFail: (err: any) => {
                message?.error(err?.msg);
            },
            onFinally: () => {
                handleCancel()
            }
        })
    }

    /**
     * 重置密码
     * @param id 账号ID
     */
    const resetPassword = (id: any) => {
        form?.setFieldsValue({
            id: id,
        })
        setTitle(id);
        setIsModalOpen(true);
    }

    /**
     * 主播账号踢出
     * @param id 账号ID
     */

    const anchorOut = async(id: any) => {
        await kickAnchorOut({
            body: {
                id: id,
            },
            onSuccess: (res: any) => {
                message?.success(res?.msg);
                actionRef?.current?.reload();
            },
            onFail: (err: any) => {
                message?.error(err?.msg);
            },
        })
    }
    return (
        <Body>
            <ProTable
                form={{autoFocusFirstInput: false}}
                headerTitle={<Title>开播账号列表</Title>}
                actionRef={actionRef}
                rowKey={'id'}
                style={{overflowX: "auto", whiteSpace: "nowrap"}}
                scroll={{x: true}}
                columns={column}
                defaultSize={"small"}
                request={async (params: any, sort: any) => {
                    return await getData(params, sort, getAnchorList);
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
                toolBarRender={() => [
                    <Button type="primary" onClick={createAccount}>
                        创建账号
                    </Button>,

                ]}
            />
            <Modal
                title={<Title>{title === undefined ? "创建账号" : "重置密码"}</Title>}
                open={isModalOpen}
                onCancel={handleCancel}
                destroyOnHidden={true}
                forceRender={true}
                onOk={form.submit}
                confirmLoading={submitLoading}
            >
                <Form name="basic" form={form} style={{marginTop: 20}} labelCol={{span: 4}} wrapperCol={{span: 20}}
                      onFinish={onFinish}>
                    <Form.Item name="id" hidden>
                        <Input/>
                    </Form.Item>
                    <Form.Item label="账号" name="username" rules={title === undefined ? [{required: true, message: '请输入账号'}] : []}
                               hidden={title !== undefined}>
                        <Input placeholder="请输入账号" allowClear={true}/>
                    </Form.Item>
                    <Form.Item label="密码" name="password" rules={[{required: true, message: '请输入密码'}]}>
                        <Input placeholder="请输入密码" allowClear={true}/>
                    </Form.Item>

                </Form>
            </Modal>

        </Body>
    );
};