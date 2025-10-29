'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button, Card, CardContent, CardHeader, CardTitle, Input } from '@demo-saas/ui';
import {
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  MagnifyingGlassIcon,
} from '@heroicons/react/24/outline';

// Mock tenant data
const tenants = [
  {
    id: '1',
    name: 'Acme Inc',
    slug: 'acme-inc',
    status: 'active',
    plan: 'Business',
    sites: 5,
    createdAt: '2023-08-15',
  },
  {
    id: '2',
    name: 'Startup Labs',
    slug: 'startup-labs',
    status: 'active',
    plan: 'Pro',
    sites: 2,
    createdAt: '2023-09-02',
  },
  {
    id: '3',
    name: 'Design Studio',
    slug: 'design-studio',
    status: 'trialing',
    plan: 'Pro',
    sites: 1,
    createdAt: '2023-10-10',
  },
  {
    id: '4',
    name: 'Tech Solutions',
    slug: 'tech-solutions',
    status: 'active',
    plan: 'Business',
    sites: 7,
    createdAt: '2023-07-22',
  },
  {
    id: '5',
    name: 'Marketing Pros',
    slug: 'marketing-pros',
    status: 'suspended',
    plan: 'Pro',
    sites: 3,
    createdAt: '2023-06-18',
  },
  {
    id: '6',
    name: 'Freelance Hub',
    slug: 'freelance-hub',
    status: 'active',
    plan: 'Free',
    sites: 1,
    createdAt: '2023-10-05',
  },
  {
    id: '7',
    name: 'Global Retail',
    slug: 'global-retail',
    status: 'active',
    plan: 'Business',
    sites: 4,
    createdAt: '2023-09-15',
  },
  {
    id: '8',
    name: 'Local Bakery',
    slug: 'local-bakery',
    status: 'trialing',
    plan: 'Pro',
    sites: 1,
    createdAt: '2023-10-18',
  },
];

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'active':
      return <CheckCircleIcon className="h-5 w-5 text-green-500" />;
    case 'suspended':
      return <XCircleIcon className="h-5 w-5 text-red-500" />;
    case 'trialing':
      return <ExclamationTriangleIcon className="h-5 w-5 text-yellow-500" />;
    default:
      return null;
  }
};

const getStatusText = (status: string) => {
  switch (status) {
    case 'active':
      return 'Active';
    case 'suspended':
      return 'Suspended';
    case 'trialing':
      return 'Trial';
    default:
      return status;
  }
};

export default function TenantsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  
  // Filter tenants based on search term
  const filteredTenants = tenants.filter(tenant => 
    tenant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tenant.slug.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold">Tenants</h1>
        <Link href="/tenants/create">
          <Button>Add Tenant</Button>
        </Link>
      </div>
      
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
            <Input
              className="pl-8"
              placeholder="Search tenants..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>
      
      <div className="rounded-md border">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Slug
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Plan
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Sites
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Created
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredTenants.map((tenant) => (
                <tr key={tenant.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{tenant.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500">{tenant.slug}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {getStatusIcon(tenant.status)}
                      <span className="ml-1.5 text-sm text-gray-500">{getStatusText(tenant.status)}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500">{tenant.plan}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500">{tenant.sites}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500">{tenant.createdAt}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <Link href={`/tenants/${tenant.id}`} className="text-indigo-600 hover:text-indigo-900 mr-4">
                      View
                    </Link>
                    <Link href={`/tenants/${tenant.id}/edit`} className="text-indigo-600 hover:text-indigo-900">
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
              
              {filteredTenants.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-4 text-center text-sm text-gray-500">
                    No tenants found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
