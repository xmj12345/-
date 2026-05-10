import React, {useRef, useState} from 'react';
import Body from "@/components/body";
import {ActionType, ProTable} from "@ant-design/pro-components";
import {Title} from "@/components";
import {App, Button, Dropdown, Form, Input, Modal, ModalFuncProps, Select, Spin, Tag} from "antd";
import {DownOutlined, ExclamationCircleOutlined} from "@ant-design/icons";
import {getData} from "@/util/page";
import {addUserS, deleteUserS, fenPeiRole, getUserDetail, getUserList, resetPassword, updatePassword} from "@/service/menuAuth/user";
import {getUser} from "@/service/menuAuth/role";

export default (): React.ReactNode => {
    const actionRef = useRef<ActionType>(null);
    const {modal, message} = App.useApp()
    /**
     * @param pagination 分页参数
     */
    const [pagination, setPagination] = useState({
        current: 1,
        pageSize: 10,
    });

    const column: any = [

        {
            title: '用户名',
            dataIndex: 'username',
        },
        {
            title: '角色名称',
            dataIndex: 'sysRoles',
            hideInSearch: true,
            render: (_: any, record: any) => {
                return record?.sysRoles[0]?.name
            }
        },
        {
            title: '状态',
            dataIndex: 'statu',
            hideInSearch: true,
            render: (_: any, record: any) => {
                return record.statu === 0 ? (
                    <Tag color="blue">正常</Tag>
                ) : (
                    <Tag color="red">禁用</Tag>
                );
            }
        },
        {
            title: '操作',
            dataIndex: 'Option',
            hideInSearch: true,
            width: 80,
            editable: false,
            render: (_: any, record: any) => {
                return <Dropdown menu={{
                    items: [
                        // {
                        //     key: "editPassword",
                        //     label: (
                        //         <a style={{fontSize: "small"}} onClick={() => {
                        //             editUser(record?.id).then()
                        //         }}>
                        //             修改密码
                        //         </a>
                        //     )
                        // },
                        {
                            key: "remove",
                            label: (
                                <a style={{fontSize: "small"}} onClick={() => {
                                    resetUser(record?.id).then()
                                }}>
                                    重置密码
                                </a>
                            )
                        },
                        {
                            key: "delete",
                            label: (
                                <a style={{fontSize: "small"}} onClick={() => {
                                    deleteUser(record?.id).then()
                                }}>
                                    删除用户
                                </a>
                            )
                        },
                        {
                            key: "role",
                            label: (
                                <a style={{fontSize: "small"}} onClick={() => {
                                    distributionRole(record?.id).then()
                                }}>
                                    分配角色
                                </a>
                            )
                        },
                    ]
                }} trigger={['click']} placement="bottom" arrow={true}>
                    <Button size={"small"} onClick={e => e.preventDefault()}>操
                        作 <DownOutlined/>
                    </Button>
                </Dropdown>;
            }
        },
    ];

    /**
     * @param form 表单实例
     * @param isModalOpen 控制表单显示隐藏
     * @param title 表单标题
     * @param loading 表单加载中
     * @param handleCancel 关闭表单
     * @param addUser 打开弹窗
     * @constructor onFinish
     */
    const [form] = Form.useForm();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [title, setTitle] = useState();
    const [loading, setLoading] = useState(false);

    const addUser = () => {
        setTitle(undefined)
        setIsModalOpen(true);
    }

    const handleCancel = () => {
        setIsModalOpen(false);
        form.resetFields();
    };

    const handleUserSubmit = async (values: any, isAdd: boolean) => {
        const body = isAdd ? {...values} : {...values,id: title};
        const api = isAdd ? addUserS : updatePassword;

        await api({
            body,
            onSuccess: (res: any) => {
                message?.success(res?.msg);
                actionRef.current?.reload();
            },
            onFail: (err: any) => {
                message?.error(err?.msg);
            },
            onFinally: () => {
                handleCancel();
                if (!isAdd) setTitle(undefined);
            }
        });
    };

    const onFinish = async (values: any) => {
        await handleUserSubmit(values, title === undefined);
    };
    /**
     * 获取编辑详情
     * @param id 角色id
     */
    const editUser = async (id: any) => {
        setTitle(id)
        setIsModalOpen(true)
        setLoading(true)
        await getUserDetail({
            onSuccess: (res: any) => {
                form?.setFieldValue("username", res?.data?.username)
            },
            onFail: (err: any) => {
                message?.error(err?.msg)
            },
            onFinally: () => {
                setLoading(false)
            }
        }, id)
    }

    /**
     * 删除角色
     * @param id 角色id
     * @constructor deleteUser
     */
    const [deleteBtn, setDeleteBtn] = useState(false)

    const deleteUser = async (ids: any) => {
        modal?.confirm({
            title: '确定删除该用户吗?',
            content: '删除后该用户不可恢复？',
            icon: <ExclamationCircleOutlined/>,
            okType: 'danger',
            loading: deleteBtn,
            onOk: async () => {
                setDeleteBtn(true)
                await deleteUserS({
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
                }, ids)
            }
        } as ModalFuncProps)
    }
    /**
     * 重置密码
     * @param id 角色id
     * @constructor resetUser
     */
    const [resetBtn, setResetBtn] = useState(false)

    const resetUser = async (ids: any) => {
        modal?.confirm({
            title: '确定重置该用户密码吗?',
            content: '重置后该用户密码为888888',
            icon: <ExclamationCircleOutlined/>,
            okType: 'danger',
            loading: resetBtn,
            onOk: async () => {
                setResetBtn(true)
                await resetPassword({
                    onSuccess: (res: any) => {
                        message?.success(res.msg)
                        actionRef.current?.reload()
                    },
                    onFail: (err: any) => {
                        message?.error(err.msg)
                    },
                    onFinally: () => {
                        setResetBtn(false)
                    }
                }, ids)
            }
        } as any)
    }
    /**
     * 分配角色
     * @param formRole 表单实例
     * @param loadingRole 表单加载中
     * @param roleModalOpen 控制表单显示隐藏
     * @param handleCancelRole 关闭表单
     * @param id 角色id
     * @param roleId 角色id
     * @param distributionRole 分配角色
     * @constructor onFinishRole
     */
    const [formRole] = Form.useForm();
    const [loadingRole, setLoadingRole] = useState(false);
    const [roleModalOpen, setRoleModalOpen] = useState(false);
    const [userId, setUserId] = useState();
    const [roleTree, setRoleTree] = useState([])
    const distributionRole = async (id: any) => {
        setLoadingRole(true)
        await getUser({
            onSuccess: (res: any) => {
                setUserId(id)
                setRoleModalOpen(true)
                const data = res?.data?.records?.map((item: any) => ({
                    label: item.name,
                    value: item.id,
                }))
                setRoleTree(data)
            },
            onFail: (err: any) => {
                message?.error(err?.msg)
            },
            onFinally: () => {
                setLoadingRole(false)
            }
        })

    }
    const handleCancelRole = () => {
        setRoleModalOpen(false);
        formRole?.resetFields();
    }
    const onFinishRole = async (values: any) => {
        await fenPeiRole({
            onSuccess: (res: any) => {
                message?.success(res.msg)
                actionRef.current?.reload()
                setUserId(undefined)
            },
            onFail: (err: any) => {
                message?.error(err.msg)
            },
            onFinally: () => {
                handleCancelRole()
            }
        }, userId, values.roleId)
    }
    return (
        <Body>
            <ProTable
                form={{autoFocusFirstInput: false}}
                headerTitle={<Title>用户管理</Title>}
                actionRef={actionRef}
                rowKey={'id'}
                style={{overflowX: "auto", whiteSpace: "nowrap"}}
                scroll={{x: true}}
                columns={column}
                defaultSize="small"
                request={async (params: any, sort: any) => {
                    return await getData(params, sort, getUserList);

                }}
                pagination={{
                    current: pagination.current,
                    pageSize: pagination.pageSize,
                    pageSizeOptions: ['10', '20', '50', '100','300','500'],
                    showSizeChanger: true,
                    onChange: (page: number, pageSize: number): any => {
                        setPagination({current: page, pageSize});
                    },
                }}
                search={false}
                toolBarRender={(): any => [
                    <Button type="primary" onClick={addUser}>
                        添加
                    </Button>,

                ]}/>

            <Modal
                title={<Title>{title === undefined ? "添加用户" : "修改密码"}</Title>}
                open={isModalOpen}
                onCancel={handleCancel}
                forceRender={true}
                onOk={form.submit}
                destroyOnHidden={true}
            >
                <Spin spinning={loading}>
                    <Form
                        name="basic"
                        form={form}
                        style={{marginTop: 20}}
                        labelCol={{span: 4}}
                        wrapperCol={{span: 20}}
                        onFinish={onFinish}
                    >

                        {title === undefined && (
                            <>
                                <Form.Item
                                    label="用户名"
                                    name="username"
                                    rules={[{required: true, message: '用户名不能为空!'}]}
                                >
                                    <Input placeholder="请输入用户名"/>
                                </Form.Item>
                                <Form.Item label="密码" name="password">
                                    <Input placeholder="默认密码888888" disabled/>
                                </Form.Item>
                            </>
                        )}

                        {title !== undefined && (
                            <>
                                <Form.Item
                                    label="旧密码"
                                    name="currentPass"
                                    rules={[{required: true, message: '旧密码不能为空!'}]}>
                                    <Input placeholder="请输入旧密码"/>
                                </Form.Item>

                                <Form.Item
                                    label="新密码"
                                    name="password"
                                    rules={[{required: true, message: '新密码不能为空!'}]}>
                                    <Input.Password placeholder="请输入新密码"/>
                                </Form.Item>
                            </>

                        )}
                    </Form>
                </Spin>
            </Modal>

            <Modal
                title={<Title>分配角色</Title>}
                open={roleModalOpen}
                onCancel={handleCancelRole}
                forceRender={true}
                onOk={formRole.submit}
                destroyOnHidden={true}

            >
                <Spin spinning={loadingRole}>
                    <Form
                        name="role"
                        form={formRole}
                        style={{marginTop: 20}}
                        labelCol={{span: 4}}
                        wrapperCol={{span: 20}}
                        onFinish={onFinishRole}
                    >
                        <Form.Item
                            label="角色"
                            name="roleId"
                            rules={[{required: true, message: '角色不能为空!'}]}
                        >
                            <Select options={roleTree} placeholder="请选择角色"/>
                        </Form.Item>

                    </Form>
                </Spin>
            </Modal>


        </Body>
    );
};
