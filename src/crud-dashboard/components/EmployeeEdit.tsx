import * as React from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { useNavigate, useParams } from 'react-router-dom';
import useNotifications from '../hooks/useNotifications/useNotifications';
import { employeeService } from '../../services/employeeService';
import { Employee, UpdateEmployeeInput } from '../../types/employee';
import EmployeeForm, {
  type FormFieldValue,
  type EmployeeFormState,
} from './EmployeeForm';
import PageContainer from './PageContainer';

function EmployeeEditForm({
  initialValues,
  onSubmit,
}: {
  initialValues: Partial<EmployeeFormState['values']>;
  onSubmit: (formValues: Partial<EmployeeFormState['values']>) => Promise<void>;
}) {
  const { employeeId } = useParams();
  const navigate = useNavigate();

  const notifications = useNotifications();

  const [formState, setFormState] = React.useState<EmployeeFormState>(() => ({
    values: initialValues,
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
    (name: keyof EmployeeFormState['values'], value: FormFieldValue) => {
      const validateField = async (values: Partial<EmployeeFormState['values']>) => {
        const errors: Partial<Record<keyof EmployeeFormState['values'], string>> = {};
        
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
          [name]: errors[name as keyof EmployeeFormState['values']],
        });
      };

      const newFormValues = { ...formValues, [name]: value };

      setFormValues(newFormValues);
      validateField(newFormValues);
    },
    [formValues, formErrors, setFormErrors, setFormValues],
  );

  const handleFormReset = React.useCallback(() => {
    setFormValues(initialValues);
  }, [initialValues, setFormValues]);

  const handleFormSubmit = React.useCallback(async () => {
    // Validate all fields
    const errors: Partial<Record<keyof EmployeeFormState['values'], string>> = {};
    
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
      await onSubmit(formValues);
      notifications.show('Employee edited successfully.', {
        severity: 'success',
        autoHideDuration: 3000,
      });

      navigate('/dashboard/employees');
    } catch (editError: any) {
      const errorMessage = editError.message;
      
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
        notifications.show('You do not have permission to edit employees. Admin access required.', {
          severity: 'error',
          autoHideDuration: 5000,
        });
        return;
      }
      
      notifications.show(
        `Failed to edit employee. Reason: ${errorMessage}`,
        {
          severity: 'error',
          autoHideDuration: 3000,
        },
      );
      throw editError;
    }
  }, [formValues, navigate, notifications, onSubmit, setFormErrors]);

  return (
    <EmployeeForm
      formState={formState}
      onFieldChange={handleFormFieldChange}
      onSubmit={handleFormSubmit}
      onReset={handleFormReset}
      submitButtonLabel="Save"
      backButtonPath={`/dashboard/employees/${employeeId}`}
    />
  );
}

export default function EmployeeEdit() {
  const { employeeId } = useParams();
  const navigate = useNavigate();

  const [employee, setEmployee] = React.useState<Employee | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<Error | null>(null);

  const loadData = React.useCallback(async () => {
    setError(null);
    setIsLoading(true);

    try {
      const showData = await employeeService.getEmployee(employeeId!);

      setEmployee(showData);
    } catch (showDataError: any) {
      const errorMessage = showDataError.message;
      
      // Handle authentication errors
      if (errorMessage.includes('Authentication failed') || errorMessage.includes('Please log in again')) {
        // Redirect to login page
        navigate('/signin');
        return;
      }
      
      setError(showDataError);
    }
    setIsLoading(false);
  }, [employeeId, navigate]);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmit = React.useCallback(
    async (formValues: Partial<EmployeeFormState['values']>) => {
      const updateInput: UpdateEmployeeInput = {
        id: employeeId!,
        name: formValues.name!,
        age: formValues.age!,
        class: formValues.class!,
        subjects: formValues.subjects!,
      };

      const updatedData = await employeeService.updateEmployee(updateInput);
      setEmployee(updatedData);
    },
    [employeeId],
  );

  const renderEdit = React.useMemo(() => {
    if (isLoading) {
      return (
        <Box
          sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            m: 1,
          }}
        >
          <CircularProgress />
        </Box>
      );
    }
    if (error) {
      return (
        <Box sx={{ flexGrow: 1 }}>
          <Alert severity="error">{error.message}</Alert>
        </Box>
      );
    }

    return employee ? (
      <EmployeeEditForm initialValues={employee} onSubmit={handleSubmit} />
    ) : null;
  }, [isLoading, error, employee, handleSubmit]);

  return (
    <PageContainer
      title={`Edit Employee ${employeeId}`}
      breadcrumbs={[
        { title: 'Employees', path: '/dashboard/employees' },
        { title: `Employee ${employeeId}`, path: `/dashboard/employees/${employeeId}` },
        { title: 'Edit' },
      ]}
    >
      <Box sx={{ display: 'flex', flex: 1 }}>{renderEdit}</Box>
    </PageContainer>
  );
}
