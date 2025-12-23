import { Lead, Expense, User } from '../types';

export const exportToCSV = <T extends Record<string, any>>(
  data: T[],
  filename: string,
  headers: { key: keyof T; label: string }[]
): void => {
  if (data.length === 0) {
    alert('No data to export');
    return;
  }

  // Create CSV header
  const csvHeaders = headers.map(h => h.label).join(',');
  
  // Create CSV rows
  const csvRows = data.map(row => {
    return headers.map(header => {
      const value = row[header.key];
      // Handle nested objects and arrays
      if (value === null || value === undefined) return '';
      if (typeof value === 'object') return JSON.stringify(value);
      // Escape commas and quotes in values
      const stringValue = String(value).replace(/"/g, '""');
      return `"${stringValue}"`;
    }).join(',');
  });

  // Combine header and rows
  const csvContent = [csvHeaders, ...csvRows].join('\n');

  // Create blob and download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportLeadsToCSV = (leads: Lead[]): void => {
  exportToCSV(leads, 'leads', [
    { key: 'id', label: 'ID' },
    { key: 'patient', label: 'Patient Name' },
    { key: 'stage', label: 'Stage' },
    { key: 'source', label: 'Source' },
    { key: 'treatmentInterest', label: 'Treatment' },
    { key: 'estimatedValue', label: 'Estimated Value' },
    { key: 'currency', label: 'Currency' },
    { key: 'createdAt', label: 'Created At' },
    { key: 'updatedAt', label: 'Updated At' }
  ]);
};

export const exportExpensesToCSV = (expenses: Expense[]): void => {
  exportToCSV(expenses, 'expenses', [
    { key: 'id', label: 'ID' },
    { key: 'category', label: 'Category' },
    { key: 'description', label: 'Description' },
    { key: 'amount', label: 'Amount' },
    { key: 'currency', label: 'Currency' },
    { key: 'date', label: 'Date' },
    { key: 'status', label: 'Status' }
  ]);
};

export const exportUsersToCSV = (users: User[]): void => {
  exportToCSV(users, 'users', [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role' },
    { key: 'status', label: 'Status' },
    { key: 'officeLocation', label: 'Office Location' }
  ]);
};

