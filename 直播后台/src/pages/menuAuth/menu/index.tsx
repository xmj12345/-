import React, {useRef, useState} from 'react';
import Body from "@/components/body";
import {ActionType, ProTable} from "@ant-design/pro-components";
import {Title} from "@/components";
import {App, Button, Dropdown, Form, Input, Modal, ModalFuncProps, Radio, Select, Spin, Tag} from "antd";
import {DownOutlined, ExclamationCircleOutlined} from "@ant-design/icons";
import {getData} from "@/util/page";
import {deleteMenus, getMenu, menuAdd, menuInfo, menuUpdate} from "@/service/menuAuth/menu";

export default (): React.ReactNode => {
    const actionRef = useRef<ActionType>(null);
    const {modal,message} = App.useApp()

    const column: any = [
        {
            title: '名称',
            dataIndex: 'name',
            hideInSearch: true
        },
        {
            title: '权限',
            dataIndex: 'perms',
            hideInSearch: true
        },
        {
            title: '类型',
            dataIndex: 'type',
            valueEnum: {
                0: {text: '目录'},
                1: {text: '菜单'}
            },
            render: (_: any, record: any) => {
                return record.type === 0 ? (
                    <Tag color="magenta">目录</Tag>
                ) : (
                    <Tag color="blue">菜单</Tag>
                );
            },
            hideInSearch: true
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
                        {
                            key: "edit",
                            label: (
                                <a style={{fontSize: "small"}} onClick={()=>{
                                    editMenu(record?.id).then()
                                }}>
                                    编 辑
                                </a>
                            )
                        },
                        {
                            key: "delete",
                            label: (
                                <a style={{fontSize: "small"}} onClick={()=>{
                                    deleteMenu(record?.id).then()
                                }}>
                                    删 除
                                </a>
                            )
                        },
                    ]
                }} trigger={['click']} placement="bottom" arrow={true}>
                    <Button size="small" onClick={e => e.preventDefault()}>操
                        作 <DownOutlined/>
                    </Button>
                </Dropdown>;
            }
        },
    ];

    /**
     * 添加修改菜单
     * @param isModalOpen 是否显示
     * @param title 弹窗标题
     * @param form 表单
     * @param handleCancel 取消
     * @param handleMenuSubmit 提交
     * @constructor onFinish
     */
    const [form] = Form.useForm();
    const [title, setTitle] = useState();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const addMenu = () => {
        setIsModalOpen(true);
    }

    const handleCancel = () => {
        setIsModalOpen(false);
        form?.resetFields();
    }
    const handleMenuSubmit = async (values: any, isAdd: boolean) => {
        const body = {
            ...values,
            parentId: values?.type === 0 ? 0 : values?.parentId,
            ...isAdd ? {} : {id: title}
        };
        const api = isAdd ? menuAdd : menuUpdate;
        await api({
            body,
            onSuccess: (res: any) => {
                message?.success(res?.msg);
                actionRef.current?.reload();
                handleCancel();
            },
            onFail: (res: any) => {
                message?.error(res?.msg);
            },
            onFinally: () => {
                handleCancel();
                if (!isAdd) setTitle(undefined);
            }
        });
    };

    const onFinish = async (values: any) => {
        await handleMenuSubmit(values, title === undefined);
    }

    /**
     * 选择父级菜单
     * @constructor handleChange
     * @param parentMenu 父级菜单
     * @param fetchParentMenuOptions 获取父级菜单
     */
    const [parentMenu, setParentMenu] = useState<any[]>([]);
    const [menuType, setMenuType] = useState()
    const fetchParentMenuOptions = async () => {
        await getMenu({
            body: {
                current: 1,
                size: 20,
            },
            onSuccess: (res) => {
                const options = res?.data?.map((item: any) => ({
                    value: item?.id,
                    label: item?.name
                }));
                setParentMenu(options);
            }
        });
    };
    const handleChange = async(e: any) => {
        setMenuType(e?.target?.value)
        if (e?.target?.value === 1) {
            await fetchParentMenuOptions();
        }
    }
    /**
     * 编辑菜单
     * @param id 菜单id
     * @param loading 编辑加载中
     */
    const [loading, setLoading] = useState(false)
    const editMenu = async(id:any) => {
        setLoading(true)
        await menuInfo({
            onSuccess:(res:any)=>{
                setTitle(id)
                setIsModalOpen(true)
                form?.setFieldsValue(res?.data)
                setMenuType(res?.data?.type)
                if(res?.data?.type === 1) {  // 如果是菜单类型，获取父级菜单选项
                    fetchParentMenuOptions()
                }
            },
            onFail:(res:any)=>{
                message?.error(res?.msg)
            },
            onFinally:()=>{
                setLoading(false)
            }
        },id)
    }
    /**
     * 删除菜单
     * @param id 菜单id
     * @param deleteBtn 删除按钮loading
     */
    const [deleteBtn, setDeleteBtn] = useState(false)
    const deleteMenu = async(ids:any) => {
        modal?.confirm({
            title: '确定删除该菜单吗?',
            content: '删除后该菜单不可恢复？',
            icon: <ExclamationCircleOutlined/>,
            okType: 'danger',
            loading: deleteBtn,
            onOk: async() => {
                setDeleteBtn(true)
                await deleteMenus({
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
    return (
        <Body>
            <ProTable
                search={false}
                form={{autoFocusFirstInput: false}}
                headerTitle={<Title>菜单管理</Title>}
                actionRef={actionRef}
                rowKey={'id'}
                style={{overflowX: "auto", whiteSpace: "nowrap"}}
                scroll={{x: true}}
                columns={column}
                defaultSize="small"
                request={async (params: any, sort: any) => {
                    return await getData(params, sort, getMenu);
                }}
                pagination={false}
                toolBarRender={() => [
                    <Button type="primary" onClick={addMenu}>
                        添加
                    </Button>,
                ]}/>
            <Modal
                title={<Title>{title === undefined ? "添加菜单" : "修改菜单"}</Title>}
                open={isModalOpen}
                onCancel={handleCancel}
                forceRender={true}
                onOk={form.submit}
                destroyOnHidden={true}>
                <Spin spinning={loading}>
                    <Form name="basic" form={form} style={{marginTop: 20}} labelCol={{span: 4}} wrapperCol={{span: 20}} onFinish={onFinish}>
                        <Form.Item label="名称" name="name" rules={[{required: true, message: '目录或菜单名称不能为空!'}]}>
                            <Input placeholder="请输入目录或菜单名称"/>
                        </Form.Item>
                        <Form.Item label="名称" name="type" initialValue={0} rules={[{required: true}]}>
                            <Radio.Group options={[{value: 0, label: '目录'}, {value: 1, label: '菜单'}]} onChange={handleChange}/>
                        </Form.Item>
                        {menuType === 1 && <Form.Item label="父级菜单" name="parentId" rules={[{required: true, message: '请选择父级菜单!'}]}>
                            <Select options={parentMenu} placeholder="请选择父级菜单"/>
                        </Form.Item>}
                        <Form.Item label="权限" name="perms" rules={[{required: true, message: '权限编码不能为空!'}]}>
                            <Input placeholder="请输入权限编码"/>
                        </Form.Item>
                    </Form>
                </Spin>
            </Modal>
        </Body>
    );
};
