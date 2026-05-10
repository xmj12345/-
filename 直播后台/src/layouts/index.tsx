import React, {useEffect, useState} from 'react';
import {App, ConfigProvider, Layout, Menu, theme} from 'antd';
import menu from "../../config/menu";
import useStyles from './index_css';
import defaultSetting from "../../config/defaultSetting";
import {history, useLocation, Outlet, useModel} from "umi";
import RightHeaderTop from "@/components/rigHeaderTop";
import TabsView from '@/components/TabsView';
import {extractPermissionNames, filterMenuByPermissions} from "@/util/permissions";


const demo: React.FC = () => {
    const [collapsed, setCollapsed] = useState(false);
    const location = useLocation();
    const {Header, Sider, Content} = Layout;
    const [isDark, setIsDark] = useState(false);
    const {message} = App.useApp();


    /**
     * @param styles 样式
     */
    const {styles} = useStyles();
    /**
     *  刷新保持路由选中状态
     */
    const [openKeys, setOpenKeys] = useState<string[]>(() => {
        const saved = localStorage.getItem('menu_openKeys');
        return saved ? JSON.parse(saved) : [];
    });

    const getDefaultOpenKey = (pathname: string) => {
        for (const item of menu) {
            if (item.children) {
                for (const child of item.children) {
                    if (child.key === pathname) {
                        return [item.key];
                    }
                }
            }
        }
        return [];
    };


    // 权限菜单
    const user = useModel("user");
    const [filteredMenu, setFilteredMenu] = useState<any[]>(menu);
    const [loading, setLoading] = useState(true)

    // const fetchData = async () => {
    //     try {
    //         setLoading(true);
    //         const res = await user?.getWebUser();
    //         console.log(res)
    //         const permissionNames = extractPermissionNames(res);
    //         console.log(permissionNames)
    //         const filtered = filterMenuByPermissions(menu, permissionNames);
    //         console.log(filtered)
    //         setFilteredMenu(filtered);
    //     } catch (error) {
    //         console.error("获取权限数据失败:", error);
    //     } finally {
    //         setLoading(false);
    //     }
    // };

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            setTimeout(() => {
                message?.error('登录失效，请重新登录');
                history.push('/login');
            }, 1000);
        }
        // fetchData()
    }, []);

    useEffect(() => {
        const defaultOpenKeys = getDefaultOpenKey(location.pathname);
        setOpenKeys((prev: any) => {
            const newOpenKeys = [...new Set([...prev, ...defaultOpenKeys])];
            localStorage.setItem('menu_openKeys', JSON.stringify(newOpenKeys));
            return newOpenKeys;
        });
    }, [location.pathname]);

    const handleOpenChange = (keys: string[]) => {
        setOpenKeys(keys);
        localStorage.setItem('menu_openKeys', JSON.stringify(keys));
    };

    const toggleTheme = () => {
        setIsDark(!isDark);
    };

    return (
        <ConfigProvider theme={{algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm}}>
            <Layout className={styles?.body}>
                <Sider trigger={null} collapsed={collapsed} style={{background: isDark ? '#000' : '#fff'}}>
                    <div style={{background: isDark ? '#000' : '#303e4e', height: "64px"}}>
                        {/*<img style={{width: "100%", marginLeft: '10px', height: "90px", marginTop: '-10px'}}*/}
                        {/*     src={(defaultSetting?.basePath || "/") + 'logo.png'} alt=''/>*/}
                    </div>
                        <Menu
                            mode="inline"
                            items={filteredMenu}
                            className={styles?.selectRoute}
                            selectedKeys={[location.pathname]}
                            openKeys={openKeys}
                            onOpenChange={handleOpenChange}
                            onClick={(item: any) => {
                                history.push(item.key);
                            }}
                        />

                </Sider>
                <Layout style={{height: '100vh', overflow: 'hidden'}}>
                    <Header style={{background: isDark ? '#000' : '#303e4e', padding: "0px"}}>
                        <div className={styles?.headerRight}>
                            <div></div>
                            {/*<Button*/}
                            {/*    type="text"*/}
                            {/*    icon={collapsed ? <MenuUnfoldOutlined/> : <MenuFoldOutlined/>}*/}
                            {/*    onClick={() => setCollapsed(!collapsed)}*/}
                            {/*    className={styles?.collapsed}*/}
                            {/*    style={{color: isDark ? '#fff' : '#000'}}/>*/}
                            <RightHeaderTop isDark={isDark} onToggleTheme={toggleTheme}/>
                        </div>
                    </Header>
                    <Content style={{overflow: 'auto', height: 'calc(100vh - 104px)'}}>
                        <div style={{
                            height: '40px',
                            position: 'sticky',
                            top: 0,
                            zIndex: 1,
                            background: isDark ? '#000' : '#fff'
                        }}>
                            <TabsView/>
                        </div>
                        <Outlet/>
                    </Content>
                </Layout>
            </Layout>
        </ConfigProvider>

    );

};

export default demo;
