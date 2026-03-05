import { useState } from 'react';
import { Table, Button, Space, Tag, Modal, Form, Input, Select, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, TeamOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { User, CreateUserParams, UpdateUserParams } from '@/types/system';
import AuthButton from '@/components/AuthButton';
import AuthWrapper from '@/components/AuthWrapper';
import * as userApi from '@/api/user';

export default function UserListPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form] = Form.useForm();

  const { data, isLoading } = useQuery({
    queryKey: ['users', page, pageSize],
    queryFn: () => userApi.getUserList({ page, pageSize }),
  });

  const createMutation = useMutation({
    mutationFn: (values: CreateUserParams) => userApi.createUser(values),
    onSuccess: () => {
      message.success('创建成功');
      queryClient.invalidateQueries({ queryKey: ['users'] });
      closeModal();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data: values }: { id: string; data: UpdateUserParams }) =>
      userApi.updateUser(id, values),
    onSuccess: () => {
      message.success('更新成功');
      queryClient.invalidateQueries({ queryKey: ['users'] });
      closeModal();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => userApi.deleteUser(id),
    onSuccess: () => {
      message.success('删除成功');
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });

  const openCreate = () => {
    setEditingUser(null);
    form.resetFields();
    setModalOpen(true);
  };

  const openEdit = (user: User) => {
    setEditingUser(user);
    form.setFieldsValue(user);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingUser(null);
    form.resetFields();
  };

  const onSubmit = async () => {
    const values = await form.validateFields();
    if (editingUser) {
      updateMutation.mutate({ id: editingUser.id, data: values });
    } else {
      createMutation.mutate(values);
    }
  };

  const roleColorMap: Record<string, string> = {
    super_admin: 'purple',
    admin: 'blue',
    guest: 'default',
  };

  const roleLabelMap: Record<string, string> = {
    super_admin: '超级管理员',
    admin: '管理员',
    guest: '访客',
  };

  const columns = [
    {
      title: '用户名',
      dataIndex: 'username',
      key: 'username',
      render: (text: string) => <span className="font-medium text-slate-800">{text}</span>,
    },
    { title: '昵称', dataIndex: 'nickname', key: 'nickname' },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
      render: (text: string) => <span className="text-slate-500">{text}</span>,
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      render: (role: string) => (
        <Tag color={roleColorMap[role] ?? 'default'}>{roleLabelMap[role] ?? role}</Tag>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'active' ? 'green' : 'red'} className="!rounded-full !px-3">
          {status === 'active' ? '启用' : '禁用'}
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
      render: (_: unknown, record: User) => (
        <Space>
          <AuthButton
            permission="user:edit"
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => openEdit(record)}
          >
            编辑
          </AuthButton>
          <AuthWrapper permission="user:delete">
            <Popconfirm
              title="确定删除该用户吗？"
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
          <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
            <TeamOutlined className="text-indigo-600 text-lg" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-800">用户管理</h3>
            <p className="text-xs text-slate-400">管理系统用户账号和角色分配</p>
          </div>
        </div>
        <AuthButton
          permission="user:create"
          type="primary"
          icon={<PlusOutlined />}
          onClick={openCreate}
          className="!rounded-lg !bg-indigo-600 hover:!bg-indigo-700 !border-none !shadow-sm"
        >
          新建用户
        </AuthButton>
      </div>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={data?.list}
        loading={isLoading}
        className="[&_.ant-table]:!rounded-lg [&_.ant-table]:!border [&_.ant-table]:!border-slate-100"
        pagination={{
          current: page,
          pageSize,
          total: data?.total,
          onChange: (p, ps) => {
            setPage(p);
            setPageSize(ps);
          },
          showSizeChanger: true,
          showTotal: (total) => `共 ${total} 条`,
        }}
      />

      <Modal
        title={editingUser ? '编辑用户' : '新建用户'}
        open={modalOpen}
        onCancel={closeModal}
        onOk={onSubmit}
        confirmLoading={createMutation.isPending || updateMutation.isPending}
        okButtonProps={{ className: '!bg-indigo-600 hover:!bg-indigo-700 !border-none' }}
      >
        <Form form={form} layout="vertical" className="mt-4">
          {!editingUser && (
            <Form.Item name="username" label="用户名" rules={[{ required: true }]}>
              <Input className="!rounded-lg" />
            </Form.Item>
          )}
          <Form.Item name="nickname" label="昵称" rules={[{ required: true }]}>
            <Input className="!rounded-lg" />
          </Form.Item>
          <Form.Item name="email" label="邮箱" rules={[{ required: true, type: 'email' }]}>
            <Input className="!rounded-lg" />
          </Form.Item>
          {!editingUser && (
            <Form.Item name="password" label="密码" rules={[{ required: true }]}>
              <Input.Password className="!rounded-lg" />
            </Form.Item>
          )}
          <Form.Item name="role" label="角色" rules={[{ required: true }]}>
            <Select
              className="[&_.ant-select-selector]:!rounded-lg"
              options={[
                { label: '超级管理员', value: 'super_admin' },
                { label: '管理员', value: 'admin' },
                { label: '访客', value: 'guest' },
              ]}
            />
          </Form.Item>
          {editingUser && (
            <Form.Item name="status" label="状态">
              <Select
                className="[&_.ant-select-selector]:!rounded-lg"
                options={[
                  { label: '启用', value: 'active' },
                  { label: '禁用', value: 'disabled' },
                ]}
              />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  );
}
