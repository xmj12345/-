import React, {useRef, useState} from 'react';
import Body from "@/components/body";
import {ProTable} from "@ant-design/pro-components";
import type {ActionType} from '@ant-design/pro-components';
import {Title} from "@/components";
import {App, Button, Dropdown, Form, Input, Modal, ModalFuncProps, Spin, Tree} from "antd";
import {DownOutlined, ExclamationCircleOutlined} from "@ant-design/icons";
import {getData} from "@/util/page";
import {delUser, fenPeiRole, getUser, getUserInfoRole, userAdd, userUpdate} from "@/service/menuAuth/role";
import {getAllMenu} from "@/service/menuAuth/menu";

export default (): React.ReactNode => {
    const actionRef:any = useRef<ActionType>(null);
    const {message,modal} = App.useApp()
    /**
     * @param pagination 分页参数
     */
    const [pagination, setPagination] = useState({
        current: 1,
        pageSize: 10,
    });

    const column: any = [

        {
            title: '角色名称',
            dataIndex: 'name',
        },
        {
            title: '角色编码',
            dataIndex: 'code',
        },
        {
            title: '权限描述',
            dataIndex: 'remark',
            hideInSearch: true,
        },
        {
            title: '操作',
            dataIndex: 'Option',
            hideInSearch: true,
            width: 80,
            editable: false,
            render: ( _:any,record: any) => {
                return <Dropdown menu={{
                    items: [
                        {
                            key: "edit",
                            label: (
                                <a style={{fontSize: "small"}} onClick={() => {
                                    editRole(record?.id).then()
                                }}>
                                    编 辑
                                </a>
                            )
                        },
                        {
                            key: "delete",
                            label: (
                                <a style={{fontSize: "small"}} onClick={() => {
                                    deleteRole(record?.id).then()
                                }}>
                                    删 除
                                </a>
                            )
                        },
                        {
                            key: "auth",
                            label: (
                                <a style={{fontSize: "small"}} onClick={() => {
                                    allocationAuth(record?.id)?.then()
                                }}>
                                    分配权限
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
     * 添加修改角色权限
     * @param isModalOpen 是否显示
     * @param form 表单实例
     */
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [form] = Form.useForm();
    const addRole = () => {
        setIsModalOpen(true);
        setTitle(undefined);
    }
    const handleCancel = () => {
        setIsModalOpen(false);
        form?.resetFields()
    }
    const handleRoleSubmit = async (values: any, isAdd: boolean) => {
        const body = isAdd ? values : {...values, id: title};
        const api = isAdd ? userAdd : userUpdate;

        await api({
            body,
            onSuccess: (res: any) => {
                message?.success(res.msg);
                actionRef.current?.reload();
            },
            onFail: (err: any) => {
                message?.error(err.msg);
            },
            onFinally: () => {
                handleCancel();
                if (!isAdd) setTitle(undefined);
            }
        });
    };

    const onFinish = async (values: any) => {
        await handleRoleSubmit(values, title === undefined);
    };

    /**
     * 获取编辑详情
     * @param id 角色id
     */
    const [title, setTitle] = useState();
    const [loading, setLoading] = useState(false);
    const editRole = async (id: any) => {
        setIsModalOpen(true);
        setLoading(true);
        setTitle(id);
        await getUserInfoRole({
            onSuccess: (res: any) => {
                form?.setFieldsValue(res?.data)
            },
            onFail: (err: any) => {
                message?.error(err.msg)
            },
            onFinally: () => {
                setLoading(false);
            }
        },id)
    }

    /**
     * 删除角色
     * @param id 角色id
     * @constructor deleteRole
     */
    const [deleteBtn, setDeleteBtn] = useState(false)

    const deleteRole = async (ids: any) => {
        modal?.confirm({
            title: '确定删除该角色吗?',
            content: '删除后该角色不可恢复？',
            icon: <ExclamationCircleOutlined/>,
            okType: 'danger',
            loading: deleteBtn,
            onOk: async() => {
                setDeleteBtn(true)
                await delUser({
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
        }as ModalFuncProps)
    }
    /**
     * 分配权限
     * @param id 角色id
     * @param authModal 是否显示分配权限弹窗
     * @param authHandleCancel 分配权限弹窗取消
     * @param authLoading 分配权限弹窗加载中
     * @param formatTreeData 递归处理数据结构
     * @param checkedKeys 分配权限弹窗选中的菜单
     * @param halfCheckedKeys 分配权限弹窗半选的菜单
     * @param authSelectId 当前角色勾选的菜单key
     * @param authOption 分配权限弹窗的树形菜单
     * @constructor authHandleOk
     */
    const [authSelectId, setAuthSelectId] = useState<any[]>([])
    const [authOption, setAuthOption] = useState()
    const [checkedKeys, setCheckedKeys] = useState<React.Key[]>([]);
    const [halfCheckedKeys, setHalfCheckedKeys] = useState<React.Key[]>([]);
    const [authModal, setAuthModal] = useState(false);
    const [authId, setAuthId] = useState()
    const [authLoading, setAuthLoading] = useState(false);
    const formatTreeData = (data: any) => {
        return data?.map((item: any) => ({
            key: item?.id,
            title: item?.title,
            ...(item?.children ? {children: formatTreeData(item?.children)} : {})
        }));
    };
    // 计算选中和半选状态
    const calculateCheckedStates = (treeData: any[], selectedIds: any[]) => {
        const checked: React.Key[] = [];
        const halfChecked: React.Key[] = [];

        const traverse = (nodes: any[]) => {
            nodes.forEach(node => {
                const isChecked = selectedIds.includes(node.key);
                const hasChildren = node.children && node.children.length > 0;

                if (hasChildren) {
                    traverse(node.children);
                    const allChildrenChecked = node.children.every((child: any) => checked.includes(child.key));
                    const someChildrenChecked = node.children.some((child: any) => checked.includes(child.key) || halfChecked.includes(child.key));

                    if (allChildrenChecked) {
                        checked.push(node.key);
                    } else if (someChildrenChecked) {
                        halfChecked.push(node.key);
                    }
                } else if (isChecked) {
                    checked.push(node.key);
                }
            });
        };

        traverse(treeData);
        return { checked, halfChecked };
    };
    const allocationAuth = async(id: any) => {
        setAuthLoading(true)
        // 先获取角色信息
        const userInfoResponse = await new Promise((resolve, reject) => {
            getUserInfoRole({
                onSuccess: (res: any) => resolve(res),
                onFail: (err: any) => reject(err)
            }, id);
        });

        // 再获取菜单树
        const menuResponse = await new Promise((resolve, reject) => {
            getAllMenu({
                onSuccess: (res: any) => resolve(res),
                onFail: (err: any) => reject(err)
            });
        });

        try {
            const userInfo = userInfoResponse as any;
            const menuData = (menuResponse as any)?.data;

            setAuthId(id);
            setAuthModal(true);
            const menuIds = userInfo?.data?.menuIds || [];
            setAuthSelectId(menuIds);

            // 格式化菜单数据
            const formattedMenuData = formatTreeData(menuData);
            setAuthOption(formattedMenuData);

            // 计算选中和半选状态
            const { checked, halfChecked } = calculateCheckedStates(formattedMenuData, menuIds);
            setCheckedKeys(checked);
            setHalfCheckedKeys(halfChecked);
        } catch (err) {
            message?.error((err as any)?.msg || '获取数据失败');
        } finally {
            setAuthLoading(false);
        }
    }
    const authHandleCancel = () => {
        setAuthModal(false)
    }
    const onSelect = (checkedKeysValue: React.Key[], info: any) => {
        setCheckedKeys(checkedKeysValue);
        setHalfCheckedKeys(info.halfCheckedKeys);
    }
    const authHandleOk = async() => {
        // 合并选中和半选的节点
        const allSelectedKeys = [...checkedKeys, ...halfCheckedKeys];
        await fenPeiRole({
            body: allSelectedKeys,
            onSuccess: (res: any) => {
                message?.success(res?.msg)
            },
            onFail: (err: any) => {
                message?.error(err?.msg)
            },
            onFinally: () => {
                authHandleCancel()
            }
        },authId)
    }



    return (
        <Body>
            <ProTable
                form={{autoFocusFirstInput: false}}
                headerTitle={<Title>角色管理</Title>}
                actionRef={actionRef}
                rowKey={'id'}
                style={{overflowX: "auto", whiteSpace: "nowrap"}}
                scroll={{x: true}}
                columns={column}
                defaultSize="small"
                request={async (params: any, sort: any) => {
                    return await getData(params, sort, getUser);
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
                search={{
                    labelWidth: 'auto',
                }}
                toolBarRender={(): any => [
                    <Button type="primary" onClick={addRole}>
                        添加
                    </Button>,
                ]}/>
            <Modal
                title={<Title>{title === undefined ? "添加角色" : "修改角色"}</Title>}
                open={isModalOpen}
                onCancel={handleCancel}
                destroyOnHidden={true}
                forceRender={true}
                onOk={form.submit}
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
                        <Form.Item
                            label="角色名称"
                            name="name"
                            rules={[{required: true, message: '角色名称不能为空!'}]}
                        >
                            <Input placeholder="请输入角色名称"/>
                        </Form.Item>

                        <Form.Item
                            label="角色编码"
                            name="code"
                            rules={[{required: true, message: '角色编码不能为空!'}]}
                        >
                            <Input placeholder="请输入角色编码"/>
                        </Form.Item>
                        <Form.Item
                            label="权限描述"
                            name="remark"
                            rules={[{required: true, message: '权限描述不能为空!'}]}
                        >
                            <Input.TextArea placeholder="请输入权限描述"/>
                        </Form.Item>
                    </Form>
                </Spin>
            </Modal>

            <Modal
                title={<Title>分配权限</Title>}
                open={authModal}
                onCancel={authHandleCancel}
                destroyOnHidden={true}
                forceRender={true}
                onOk={authHandleOk}
            >
                <Spin spinning={authLoading}>
                    <Tree
                        checkable
                        //@ts-ignore
                        onCheck={onSelect}
                        treeData={authOption}
                        checkedKeys={checkedKeys}
                        halfCheckedKeys={halfCheckedKeys}
                    />
                </Spin>
            </Modal>

        </Body>
    );
};

