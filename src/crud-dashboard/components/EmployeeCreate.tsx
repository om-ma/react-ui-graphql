import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import useNotifications from '../hooks/useNotifications/useNotifications';
import { employeeService } from '../../services/employeeService';
import { CreateEmployeeInput } from '../../types/employee';
import EmployeeForm, {
  type FormFieldValue,
  type EmployeeFormState,
} from './EmployeeForm';
import PageContainer from './PageContainer';

const INITIAL_FORM_VALUES: Partial<CreateEmployeeInput> = {
  subjects: [],
};

export default function EmployeeCreate() {
  const navigate = useNavigate();

  const notifications = useNotifications();

  const [formState, setFormState] = React.useState<EmployeeFormState>(() => ({
    values: INITIAL_FORM_VALUES,
    errors: {},
  }));
  const formValues = formState.values;
  const formErrors = formState.errors;

  const setFormValues = React.useCallback(
    (newFormValues: Partial<EmployeeFormState['values']>) => {
      setFormState((previousState) => ({
        ...previousState,
        values: newFormValues,
      }));
    },
    [],
  );

  const setFormErrors = React.useCallback(
    (newFormErrors: Partial<EmployeeFormState['errors']>) => {
      setFormState((previousState) => ({
        ...previousState,
        errors: newFormErrors,
      }));
    },
    [],
  );

  const handleFormFieldChange = React.useCallback(
    (name: keyof CreateEmployeeInput, value: FormFieldValue) => {
      const validateField = async (values: Partial<CreateEmployeeInput>) => {
        const errors: Partial<Record<keyof CreateEmployeeInput, string>> = {};
        
        // Basic validation
        if (!values.name || values.name.trim().length === 0) {
          errors.name = 'Name is required';
        }
        if (!values.age || values.age <= 0) {
          errors.age = 'Age must be a positive number';
        }
        if (!values.class || values.class.trim().length === 0) {
          errors.class = 'Class is required';
        }
        if (!values.subjects || values.subjects.length === 0) {
          errors.subjects = 'At least one subject is required';
        }

        setFormErrors({
          ...formErrors,
          [name]: errors[name as keyof CreateEmployeeInput],
        });
      };

      const newFormValues = { ...formValues, [name]: value };

      setFormValues(newFormValues);
      validateField(newFormValues);
    },
    [formValues, formErrors, setFormErrors, setFormValues],
  );

  const handleFormReset = React.useCallback(() => {
    setFormValues(INITIAL_FORM_VALUES);
  }, [setFormValues]);

  const handleFormSubmit = React.useCallback(async () => {
    // Validate all fields
    const errors: Partial<Record<keyof CreateEmployeeInput, string>> = {};
    
    if (!formValues.name || formValues.name.trim().length === 0) {
      errors.name = 'Name is required';
    }
    if (!formValues.age || formValues.age <= 0) {
      errors.age = 'Age must be a positive number';
    }
    if (!formValues.class || formValues.class.trim().length === 0) {
      errors.class = 'Class is required';
    }
    if (!formValues.subjects || formValues.subjects.length === 0) {
      errors.subjects = 'At least one subject is required';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    
    setFormErrors({});

    try {
      const createInput: CreateEmployeeInput = {
        name: formValues.name!,
        age: formValues.age!,
        class: formValues.class!,
        subjects: formValues.subjects!,
      };

      await employeeService.createEmployee(createInput);
      
      notifications.show('Employee created successfully.', {
        severity: 'success',
        autoHideDuration: 3000,
      });

      navigate('/dashboard/employees');
    } catch (createError: any) {
      const errorMessage = createError.message;
      
      // Handle authentication errors
      if (errorMessage.includes('Authentication failed') || errorMessage.includes('Please log in again')) {
        notifications.show('Your session has expired. Please log in again.', {
          severity: 'warning',
          autoHideDuration: 5000,
        });
        navigate('/signin');
        return;
      }
      
      // Handle admin access errors
      if (errorMessage.includes('Access denied') || errorMessage.includes('Admin privileges required')) {
        notifications.show('You do not have permission to create employees. Admin access required.', {
          severity: 'error',
          autoHideDuration: 5000,
        });
        return;
      }
      
      notifications.show(
        `Failed to create employee. Reason: ${errorMessage}`,
        {
          severity: 'error',
          autoHideDuration: 3000,
        },
      );
      throw createError;
    }
  }, [formValues, navigate, notifications, setFormErrors]);

  return (
    <PageContainer
      title="New Employee"
      breadcrumbs={[{ title: 'Employees', path: '/dashboard/employees' }, { title: 'New' }]}
    >
      <EmployeeForm
        formState={formState}
        onFieldChange={handleFormFieldChange}
        onSubmit={handleFormSubmit}
        onReset={handleFormReset}
        submitButtonLabel="Create"
      />
    </PageContainer>
  );
}
