export function get_role_home(role) {
  if (role === 'agent') return '/agent';
  if (role === 'admin') return '/admin';
  if (role === 'customer') return '/my-parcels';
  return '/';
}
