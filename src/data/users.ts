export interface User {
  username: string;
  password: string;
}

// Demo accounts published by Sauce Labs on the login page itself. Never put real credentials here.
const PUBLIC_DEMO_PASSWORD = 'secret_sauce';

export const users = {
  standard: { username: 'standard_user', password: PUBLIC_DEMO_PASSWORD },
  lockedOut: { username: 'locked_out_user', password: PUBLIC_DEMO_PASSWORD },
} satisfies Record<string, User>;
