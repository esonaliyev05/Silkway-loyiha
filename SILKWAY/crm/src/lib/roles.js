const STAFF_ROLES = ['manager', 'boss'];
export const isStaff = (user) => STAFF_ROLES.includes(user?.role);
export const isBoss = (user) => user?.role === 'boss';
export const ROLE_LABELS = { boss: 'Boss', manager: 'Menejer' };
