export interface Employee {
  id: string;
  name: string;
  age: number;
  class: string;
  subjects: string[];
  attendance: boolean[];
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeFiltersInput {
  age?: number;
  class?: string;
  name?: string;
  subjects?: string[];
}

export interface PaginationInput {
  limit?: number;
  page?: number;
  sortBy?: string;
  sortOrder?: string;
}

export interface EmployeePaginatedResponse {
  employees: Employee[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface CreateEmployeeInput {
  name: string;
  age: number;
  class: string;
  subjects: string[];
}

export interface UpdateEmployeeInput {
  id: string;
  name?: string;
  age?: number;
  class?: string;
  subjects?: string[];
  attendance?: boolean[];
}
