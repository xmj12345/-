import { useState, useEffect } from 'react';
import { history } from 'umi';
import menuConfig from '@/../config/menu'; // 引入菜单配置

type Tab = {
    key: string; // 唯一标识
    label: string; // 标签名称
    path: string; // 路由路径
};

// 动态生成 routeNameMap
const generateRouteNameMap = (menuConfig: any) => {
    const routeNameMap: Record<string, string> = {};

    const traverseMenu = (menuItems: any[]) => {
        menuItems.forEach((item) => {
            if (item.key) {
                routeNameMap[item.key] = item.label; // 将 key 和 label 映射起来
            }
            if (item.children) {
                traverseMenu(item.children); // 递归处理子菜单
            }
        });
    };

    traverseMenu(menuConfig);
    return routeNameMap;
};

const routeNameMap = generateRouteNameMap(menuConfig);

// 根据路径生成 Tab 标签名称
const generateTabLabel = (path: string) => {
    return routeNameMap[path] || '未知页面'; // 如果路径不存在，返回默认值
};

const useTabs = () => {
    const [tabs, setTabs] = useState<Tab[]>([]);
    const [activeKey, setActiveKey] = useState<string>('');

    // 监听路由变化，新增或激活 Tab
    useEffect(() => {
        const path = history.location.pathname;
        const label = generateTabLabel(path); // 根据路径生成标签名称
        const key = path;

        // 如果 Tab 已存在，则激活它；否则新增 Tab
        const existingTab = tabs.find((tab) => tab.key === key);
        if (existingTab) {
            setActiveKey(key);
        } else {
            setTabs((prevTabs) => [...prevTabs, { key, label, path }]);
            setActiveKey(key);
        }
    }, [history.location.pathname]);

    // 删除 Tab
    const removeTab = (targetKey: string) => {
        const newTabs = tabs.filter((tab) => tab.key !== targetKey);
        setTabs(newTabs);

        // 如果删除的是当前激活的 Tab，则跳转到上一个 Tab
        if (targetKey === activeKey) {
            const lastTab = newTabs[newTabs.length - 1];
            if (lastTab) {
                history.push(lastTab.path);
            } else {
                history.push('/'); // 如果没有 Tab 了，跳转到首页
            }
        }
    };

    // 跳转到指定 Tab
    const handleTabClick = (key: string) => {
        const tab = tabs.find((tab) => tab.key === key);
        if (tab) {
            history.push(tab.path);
        }
    };

    return { tabs, activeKey, removeTab, handleTabClick };
};

export default useTabs;
