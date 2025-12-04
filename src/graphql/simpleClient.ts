import { GraphQLClient } from 'graphql-request';

const client = new GraphQLClient('http://18.139.37.51/graphql');

export const gqlClient = client;
