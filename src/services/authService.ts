import { gqlClient } from '../graphql/simpleClient';
import { LoginInput, RegisterInput, AuthResponse } from '../types/auth';

export const authService = {
  login: async (loginInput: LoginInput): Promise<AuthResponse> => {
    const mutation = `
      mutation Login($loginInput: LoginInput!) {
        login(loginInput: $loginInput) {
          token
          user {
            id
            email
            username
            roles
            createdAt
            updatedAt
          }
        }
      }
    `;

    const response = await gqlClient.request(mutation, { loginInput });
    return response.login;
  },

  register: async (registerInput: RegisterInput): Promise<AuthResponse> => {
    const mutation = `
      mutation Register($registerInput: RegisterInput!) {
        register(registerInput: $registerInput) {
          token
          user {
            id
            email
            username
            roles
            createdAt
            updatedAt
          }
        }
      }
    `;

    const response = await gqlClient.request(mutation, { registerInput });
    return response.register;
  },
};
