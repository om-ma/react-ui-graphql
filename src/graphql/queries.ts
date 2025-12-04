import { gql } from '@apollo/client';

export const GET_EMPLOYEES = gql`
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

export const GET_EMPLOYEES_PAGINATED = gql`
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

export const GET_EMPLOYEE = gql`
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
