import React, {useRef, useState} from 'react';
import Body from "@/components/body";
import {ActionType, ProTable} from "@ant-design/pro-components";
import {Title} from "@/components";
import {App, Button, Dropdown, Form, Input, message, Modal, ModalProps} from "antd";
import {getData} from "@/util/page";

import {DownOutlined, ExclamationCircleOutlined} from "@ant-design/icons";
import {addOrUpdateChannel, deleteChannel, deleteChannels, getChannelList} from "@/service/channel";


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
            title: '频道名称',
            dataIndex: 'channelName',
        },
        {
            title: '引用次数',
            dataIndex: 'channelUse',
            hideInSearch: true,
        },
        {
            title: '创建时间',
            dataIndex: 'gmtCreate',
            hideInSearch: true,

        },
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
                                updateChannel(record)
                            }}>
                                修改
                            </a>
                        )
                    },
                    {
                        key: "delete",
                        label: (
                            <a style={{fontSize: "small"}} aria-disabled={record?.roomCode}  onClick={() => {
                                deleteChannel(record?.id)
                            }}>
                                删除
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

        setSubmitLoading(true);
        await addOrUpdateChannel({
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
     * 修改账号
     * @param record
     */
    const updateChannel = (record: any) => {
        form?.setFieldsValue({
            id: record?.id,
            channelName: record?.channelName,
        })
        setTitle(record?.id);
        setIsModalOpen(true);
    }


    /**
     * 删除频道
     * @param id 频道id
     */
    const {modal} = App.useApp()
    const [deleteBtn, setDeleteBtn] = useState(false)
    const deleteChannel = async (ids: any) => {
        modal?.confirm({
            title: '确定删除该频道吗?',
            content: '删除后该频道不可恢复？',
            icon: <ExclamationCircleOutlined/>,
            okType: 'danger',
            loading: deleteBtn,
            onOk: async () => {
                setDeleteBtn(true)
                await deleteChannels({
                    body:{
                        id: ids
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
        })
    }



    return (
        <Body>
            <ProTable
                form={{autoFocusFirstInput: false}}
                headerTitle={<Title>频道列表</Title>}
                actionRef={actionRef}
                rowKey={'id'}
                style={{overflowX: "auto", whiteSpace: "nowrap"}}
                scroll={{x: true}}
                columns={column}
                defaultSize={"small"}
                request={async (params: any, sort: any) => {
                    return await getData(params, sort, getChannelList);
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
                        添加频道
                    </Button>,

                ]}
            />
            <Modal
                title={<Title>{title === undefined ? "添加频道" : "修改频道"}</Title>}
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
                    <Form.Item label="频道名称" name="channelName" rules={[{required: true, message: '请输入频道名称'}]}>
                        <Input placeholder="请输入频道名称" allowClear={true}/>
                    </Form.Item>

                </Form>
            </Modal>

        </Body>
    );
};