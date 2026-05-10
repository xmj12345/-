export const  extractPermissionNames =(tree: any[]): string[] =>{
    const result: string[] = [];

    function dfs(nodes: any[]) {

        for (const node of nodes) {
            if (node.name) {
                result.push(node.name);
            }
            if (Array.isArray(node.children) && node.children.length > 0) {
                dfs(node.children);
            }
        }
    }

    if (Array.isArray(tree)) {
        dfs(tree);
    }
    return result;
}
export const  filterMenuByPermissions = (menuItems: any[], permissionNames: string[]): any[]=> {
    // 如果没有权限数据，返回原始菜单
    if (!permissionNames || permissionNames.length === 0) {
        return menuItems;
    }

    return menuItems.reduce((acc: any[], item) => {
        const hasPermission = item.accessible && permissionNames.includes(item.accessible);

        let filteredChildren: any[] = [];
        if (Array.isArray(item.children)) {
            filteredChildren = filterMenuByPermissions(item.children, permissionNames);
        }

        // 保留：自身有权限，或者子菜单有权限
        if (hasPermission || filteredChildren.length > 0) {
            acc.push({
                ...item,
                children: filteredChildren.length > 0 ? filteredChildren : undefined,
            });
        }

        return acc;
    }, []);
}

