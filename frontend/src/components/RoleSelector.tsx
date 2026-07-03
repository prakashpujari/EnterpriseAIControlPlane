import { Role } from '../types';

interface RoleSelectorProps {
  value: string;
  onChange: (role: string) => void;
}

const roles: { value: Role; label: string }[] = [
  { value: 'support_engineer', label: 'Support Engineer' },
  { value: 'mortgage_analyst', label: 'Mortgage Analyst' },
  { value: 'compliance_officer', label: 'Compliance Officer' },
  { value: 'product_owner', label: 'Product Owner' },
];

export default function RoleSelector({ value, onChange }: RoleSelectorProps) {
  return (
    <div className="flex items-center gap-2">
      <label className="text-sm font-medium">Role:</label>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="rounded border px-2 py-1 text-sm"
      >
        {roles.map(role => (
          <option key={role.value} value={role.value}>
            {role.label}
          </option>
        ))}
      </select>
    </div>
  );
}