import { gqlClient } from '../graphql/simpleClient';
import {
  Employee,
  EmployeeFiltersInput,
  PaginationInput,
  EmployeePaginatedResponse,
  CreateEmployeeInput,
  UpdateEmployeeInput,
} from '../types/employee';

// Create a client with authorization headers
const getAuthenticatedClient = () => {
  const token = localStorage.getItem('token');
  return {
    ...gqlClient,
    request: async (query: any, variables?: any) => {
      const response = await fetch('http://18.139.37.51/graphql', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : '',
        },
        body: JSON.stringify({ query, variables }),
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Authentication failed. Please log in again.');
        }
        if (response.status === 403) {
          throw new Error('Access denied. Admin privileges required for this operation.');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      if (result.errors) {
        const error = result.errors[0];
        
        // Handle specific GraphQL errors
        if (error.message.includes('Unauthorized') || error.message.includes('Authentication')) {
          throw new Error('Authentication failed. Please log in again.');
        }
        
        // Handle specific admin/role errors
        if (
          error.message.includes('required roles: ADMIN') ||
          error.message.includes('does not have the required roles') ||
          error.extensions?.code === 'FORBIDDEN' ||
          error.message.includes('Forbidden') ||
          error.message.includes('admin') ||
          error.message.includes('access')
        ) {
          throw new Error('Access denied. Admin privileges required for this operation.');
        }
        
        throw new Error(error.message);
      }

      return result.data;
    },
  };
};

export const employeeService = {
  // Get all employees
  async getEmployees(filters?: EmployeeFiltersInput): Promise<Employee[]> {
    const query = `
      query GetEmployees($filters: EmployeeFiltersInput) {
        employees(filters: $filters) {
          id
          name
          age
          class
          subjects
          attendance
          createdAt
          updatedAt
        }
      }
    `;

    const client = getAuthenticatedClient();
    const response = await client.request(query, { filters });
    return response.employees;
  },

  // Get paginated employees
  async getEmployeesPaginated(
    filters?: EmployeeFiltersInput,
    pagination?: PaginationInput
  ): Promise<EmployeePaginatedResponse> {
    const query = `
      query GetEmployeesPaginated($filters: EmployeeFiltersInput, $pagination: PaginationInput!) {
        employeesPaginated(filters: $filters, pagination: $pagination) {
          employees {
            id
            name
            age
            class
            subjects
            attendance
            createdAt
            updatedAt
          }
          total
          page
          limit
          totalPages
          hasNextPage
          hasPreviousPage
        }
      }
    `;

    const variables = {
      filters,
      pagination: pagination || { limit: 10, page: 1, sortBy: 'createdAt', sortOrder: 'DESC' },
    };

    const client = getAuthenticatedClient();
    const response = await client.request(query, variables);
    return response.employeesPaginated;
  },

  // Get single employee
  async getEmployee(id: string): Promise<Employee> {
    const query = `
      query GetEmployee($id: ID!) {
        employee(id: $id) {
          id
          name
          age
          class
          subjects
          attendance
          createdAt
          updatedAt
        }
      }
    `;

    const client = getAuthenticatedClient();
    const response = await client.request(query, { id });
    return response.employee;
  },

  // Create employee
  async createEmployee(input: CreateEmployeeInput): Promise<Employee> {
    const mutation = `
      mutation CreateEmployee($createEmployeeInput: CreateEmployeeInput!) {
        createEmployee(createEmployeeInput: $createEmployeeInput) {
          id
          name
          age
          class
          subjects
          attendance
          createdAt
          updatedAt
        }
      }
    `;

    const client = getAuthenticatedClient();
    const response = await client.request(mutation, {
      createEmployeeInput: input,
    });
    return response.createEmployee;
  },

  // Update employee
  async updateEmployee(input: UpdateEmployeeInput): Promise<Employee> {
    const mutation = `
      mutation UpdateEmployee($updateEmployeeInput: UpdateEmployeeInput!) {
        updateEmployee(updateEmployeeInput: $updateEmployeeInput) {
          id
          name
          age
          class
          subjects
          attendance
          createdAt
          updatedAt
        }
      }
    `;

    const client = getAuthenticatedClient();
    const response = await client.request(mutation, {
      updateEmployeeInput: input,
    });
    return response.updateEmployee;
  },

  // Delete employee
  async deleteEmployee(id: string): Promise<boolean> {
    const mutation = `
      mutation RemoveEmployee($id: ID!) {
        removeEmployee(id: $id)
      }
    `;

    const client = getAuthenticatedClient();
    const response = await client.request(mutation, { id });
    return response.removeEmployee;
  },

  // Mark attendance
  async markAttendance(id: string, present: boolean): Promise<Employee> {
    const mutation = `
      mutation MarkAttendance($id: ID!, $present: Boolean!) {
        markAttendance(id: $id, present: $present) {
          id
          name
          age
          class
          subjects
          attendance
          createdAt
          updatedAt
        }
      }
    `;

    const client = getAuthenticatedClient();
    const response = await client.request(mutation, { id, present });
    return response.markAttendance;
  },
};
