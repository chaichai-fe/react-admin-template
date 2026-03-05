import { useState } from 'react';
import { Table, Button, Space, Tag, Modal, Form, Input, Tree, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SafetyOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Role, CreateRoleParams, UpdateRoleParams } from '@/types/system';
import AuthButton from '@/components/AuthButton';
import AuthWrapper from '@/components/AuthWrapper';
import * as roleApi from '@/api/role';

const ALL_PERMISSIONS_TREE = [
  {
    title: '仪表盘',
    key: 'dashboard:view',
  },
  {
    title: '系统管理',
    key: 'system:menu',
    children: [
      {
        title: '用户管理',
        key: 'user:_group',
        children: [
          { title: '查看用户', key: 'user:list' },
          { title: '创建用户', key: 'user:create' },
          { title: '编辑用户', key: 'user:edit' },
          { title: '删除用户', key: 'user:delete' },
        ],
      },
      {
        title: '角色管理',
        key: 'role:_group',
        children: [
          { title: '查看角色', key: 'role:list' },
          { title: '创建角色', key: 'role:create' },
          { title: '编辑角色', key: 'role:edit' },
          { title: '删除角色', key: 'role:delete' },
        ],
      },
    ],
  },
];

export default function RoleListPage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [checkedKeys, setCheckedKeys] = useState<string[]>([]);
  const [form] = Form.useForm();

  const { data: roles, isLoading } = useQuery({
    queryKey: ['roles'],
    queryFn: roleApi.getRoleList,
  });

  const createMutation = useMutation({
    mutationFn: (values: CreateRoleParams) => roleApi.createRole(values),
    onSuccess: () => {
      message.success('创建成功');
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      closeModal();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data: values }: { id: string; data: UpdateRoleParams }) =>
      roleApi.updateRole(id, values),
    onSuccess: () => {
      message.success('更新成功');
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      closeModal();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => roleApi.deleteRole(id),
    onSuccess: () => {
      message.success('删除成功');
      queryClient.invalidateQueries({ queryKey: ['roles'] });
    },
  });

  const openCreate = () => {
    setEditingRole(null);
    setCheckedKeys([]);
    form.resetFields();
    setModalOpen(true);
  };

  const openEdit = (role: Role) => {
    setEditingRole(role);
    setCheckedKeys(role.permissions);
    form.setFieldsValue(role);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingRole(null);
    setCheckedKeys([]);
    form.resetFields();
  };

  const onSubmit = async () => {
    const values = await form.validateFields();
    const params = { ...values, permissions: checkedKeys };
    if (editingRole) {
      updateMutation.mutate({ id: editingRole.id, data: params });
    } else {
      createMutation.mutate(params);
    }
  };

  const columns = [
    {
      title: '角色名称',
      dataIndex: 'name',
      key: 'name',
      render: (text: string) => <span className="font-medium text-slate-800">{text}</span>,
    },
    {
      title: '角色编码',
      dataIndex: 'code',
      key: 'code',
      render: (text: string) => (
        <code className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-xs font-mono">
          {text}
        </code>
      ),
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      render: (text: string) => <span className="text-slate-500">{text}</span>,
    },
    {
      title: '权限数',
      dataIndex: 'permissions',
      key: 'permissions',
      render: (perms: string[]) => (
        <Tag color="blue" className="!rounded-full !px-3">
          {perms.length} 项
        </Tag>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (text: string) => <span className="text-slate-400 text-xs">{text}</span>,
    },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, record: Role) => (
        <Space>
          <AuthButton
            permission="role:edit"
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => openEdit(record)}
          >
            编辑
          </AuthButton>
          <AuthWrapper permission="role:delete">
            <Popconfirm
              title="确定删除该角色吗？"
              description="删除后无法恢复"
              onConfirm={() => deleteMutation.mutate(record.id)}
            >
              <Button type="link" size="small" danger icon={<DeleteOutlined />}>
                删除
              </Button>
            </Popconfirm>
          </AuthWrapper>
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
            <SafetyOutlined className="text-emerald-600 text-lg" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-800">角色管理</h3>
            <p className="text-xs text-slate-400">管理系统角色和权限分配</p>
          </div>
        </div>
        <AuthButton
          permission="role:create"
          type="primary"
          icon={<PlusOutlined />}
          onClick={openCreate}
          className="!rounded-lg !bg-indigo-600 hover:!bg-indigo-700 !border-none !shadow-sm"
        >
          新建角色
        </AuthButton>
      </div>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={roles}
        loading={isLoading}
        className="[&_.ant-table]:!rounded-lg [&_.ant-table]:!border [&_.ant-table]:!border-slate-100"
        pagination={{ showSizeChanger: true, showTotal: (total) => `共 ${total} 条` }}
      />

      <Modal
        title={editingRole ? '编辑角色' : '新建角色'}
        open={modalOpen}
        onCancel={closeModal}
        onOk={onSubmit}
        confirmLoading={createMutation.isPending || updateMutation.isPending}
        width={640}
        okButtonProps={{ className: '!bg-indigo-600 hover:!bg-indigo-700 !border-none' }}
      >
        <Form form={form} layout="vertical" className="mt-4">
          <Form.Item name="name" label="角色名称" rules={[{ required: true }]}>
            <Input className="!rounded-lg" />
          </Form.Item>
          {!editingRole && (
            <Form.Item name="code" label="角色编码" rules={[{ required: true }]}>
              <Input className="!rounded-lg" />
            </Form.Item>
          )}
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={2} className="!rounded-lg" />
          </Form.Item>
          <Form.Item label="权限分配">
            <div className="border border-slate-200 rounded-lg p-3 bg-slate-50/50 max-h-60 overflow-auto">
              <Tree
                checkable
                treeData={ALL_PERMISSIONS_TREE}
                checkedKeys={checkedKeys}
                onCheck={(keys) => setCheckedKeys(keys as string[])}
                defaultExpandAll
              />
            </div>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
