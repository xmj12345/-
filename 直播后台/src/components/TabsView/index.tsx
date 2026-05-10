import React, { useEffect, useState } from 'react';
import { Tabs } from 'antd';
import { history, useLocation } from 'umi';
import menu from '../../../config/menu';
import useStyles from './index_css';

interface TabItem {
  key: string;
  label: string;
  closable: boolean;
}

const TabsView: React.FC = () => {
  const location = useLocation();
  const [activeKey, setActiveKey] = useState(location.pathname);
  const [items, setItems] = useState<TabItem[]>([]);

  // 根据路径查找菜单项
  const findMenuTitle = (path: string) => {
    const findInItems = (items: any[]): string | null => {
      for (const item of items) {
        if (item.key === path) {
          return item.label;
        }
        if (item.children) {
          const found = findInItems(item.children);
          if (found) return found;
        }
      }
      return null;
    };
    return findInItems(menu) || '未知页面';
  };

  // 添加新标签
  const addTab = (path: string) => {
    // 如果已经存在该标签，则不添加
    if (items.find(item => item.key === path)) {
      setActiveKey(path);
      return;
    }

    const title = findMenuTitle(path);
    setItems(prev => [...prev, {
      key: path,
      label: title,
      closable: true
    }]);
    setActiveKey(path);
  };

  // 监听路由变化
  useEffect(() => {
    if (location.pathname === '/') {
      return; // 不处理根路径
    }
    addTab(location.pathname);
  }, [location.pathname]);

  // 切换标签
  const onChange = (key: string) => {
    history.push(key);
  };

  // 关闭标签
  const onEdit = (targetKey: any, action: 'add' | 'remove') => {
    if (action === 'remove') {
      const targetIndex = items.findIndex(item => item.key === targetKey);
      const newItems = items.filter(item => item.key !== targetKey);
      
      // 如果关闭的是当前激活的标签，需要激活相邻的标签
      if (targetKey === activeKey) {
        const newActiveKey = newItems[targetIndex === 0 ? 0 : targetIndex - 1]?.key || '/';
        setActiveKey(newActiveKey);
        history.push(newActiveKey);
      }
      
      setItems(newItems);
    }
  };
  const {styles} = useStyles();

  return (
    <Tabs
      hideAdd
      onChange={onChange}
      className={styles?.tabs}
      activeKey={activeKey}
      type="editable-card"
      onEdit={onEdit}
      items={items}
      style={{background: '#fff'}}
    />
  );
};

export default TabsView;
