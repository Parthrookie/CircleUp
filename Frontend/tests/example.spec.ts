import "dotenv/config";
import { test, expect } from "@playwright/test";

const email = process.env.CIRCLEUP_TEST_EMAIL;
const password = process.env.CIRCLEUP_TEST_PASSWORD;

// Helper: log in before testing protected community pages
async function loginTestUser(page: any) {
  await page.goto("/login");

  await page.locator("#login-email").fill(email!);
  await page.locator("#login-password").fill(password!);

  await page.getByRole("button", { name: "Login" }).click();

  await expect(
    page.getByRole("button", { name: "Open profile menu" })
  ).toBeVisible();
}

// 1. Invalid community ID displays the not-found state
test("Invalid community ID displays Community Not Found", async ({ page }) => {
  test.skip(!email || !password, "Test credentials are not configured.");

  await loginTestUser(page);
  await page.goto("/community/000000000000000000000000");

  await expect(
    page.getByRole("heading", { name: "Community Not Found" })
  ).toBeVisible();
});

// 2. Not-found page provides navigation back to Explore
test("Not-found community page links back to Explore", async ({ page }) => {
  test.skip(!email || !password, "Test credentials are not configured.");

  await loginTestUser(page);
  await page.goto("/community/000000000000000000000000");

  await page.getByRole("link", { name: /Back to Explore/i }).click();

  await expect(page).toHaveURL(/\/explore$/);
});

// 3. Public community displays its membership controls
test("Public community displays Join Community button", async ({ page }) => {
  test.skip(
    !email || !password || !process.env.TEST_PUBLIC_COMMUNITY_ID,
    "Test credentials or public community ID are missing."
  );

  await loginTestUser(page);

  await page.goto(`/community/${process.env.TEST_PUBLIC_COMMUNITY_ID}`);

  await expect(
    page.getByText("Public Community", { exact: true })
  ).toBeVisible();

  await expect(
    page.getByRole("button", { name: "Join Community" })
  ).toBeVisible();
});

// 4. User can join a public community
test("User can join a public community", async ({ page }) => {
  test.skip(
    !email || !password || !process.env.TEST_PUBLIC_COMMUNITY_ID,
    "Test credentials or public community ID are missing."
  );

  await loginTestUser(page);

  await page.goto(`/community/${process.env.TEST_PUBLIC_COMMUNITY_ID}`);

  await page.getByRole("button", { name: "Join Community" }).click();

  await expect(
    page.getByText("You joined the community!")
  ).toBeVisible();

  await expect(
    page.getByText("Joined Community")
  ).toBeVisible();
});

// 5. User can leave a public community
test("User can leave a public community", async ({ page }) => {
  test.skip(
    !email || !password || !process.env.TEST_PUBLIC_COMMUNITY_ID,
    "Test credentials or public community ID are missing."
  );

  await loginTestUser(page);

  await page.goto(`/community/${process.env.TEST_PUBLIC_COMMUNITY_ID}`);

  // Join first if the user is not already a member
  const joinButton = page.getByRole("button", { name: "Join Community" });

  if (await joinButton.isVisible().catch(() => false)) {
    await joinButton.click();

    await expect(
      page.getByText("Joined Community")
    ).toBeVisible();
  }

  await page.getByRole("button", { name: "Leave community" }).click();

  await expect(
    page.getByText("You left the community.")
  ).toBeVisible();

  await expect(
    page.getByRole("button", { name: "Join Community" })
  ).toBeVisible();
});

test("CircleUp login page loads correctly", async ({ page }) => {
  await page.goto("/login");

  await expect(
    page.getByRole("heading", { name: /Welcome Back/i })
  ).toBeVisible();

  await expect(page.locator("#login-email")).toBeVisible();
  await expect(page.locator("#login-password")).toBeVisible();

  await expect(
    page.getByRole("button", { name: "Login" })
  ).toBeVisible();
});

test("User can log in successfully", async ({ page }) => {
  test.skip(!email || !password, "Test credentials are not configured.");

  await page.goto("/login");

  await page.locator("#login-email").fill(email!);
  await page.locator("#login-password").fill(password!);

  await page.getByRole("button", { name: "Login" }).click();

  await expect(page).toHaveURL("http://localhost:5173/");

  await expect(
    page.getByRole("heading", { name: /Find Your People/i })
  ).toBeVisible();
});

test("User can log out successfully", async ({ page }) => {
  test.skip(!email || !password, "Test credentials are not configured.");

  // Log in first
  await page.goto("/login");

  await page.locator("#login-email").fill(email!);
  await page.locator("#login-password").fill(password!);

  await page.getByRole("button", { name: "Login" }).click();

  await expect(page).toHaveURL("http://localhost:5173/");

  // Open profile menu
  await page.getByRole("button", { name: "Open profile menu" }).click();

  // Verify Logout option
  const logoutButton = page.getByRole("button", { name: "Logout" });
  await expect(logoutButton).toBeVisible();

  // Monitor logout API request
  const logoutRequest = page.waitForResponse(
    (response) =>
      response.url().includes("/api/auth/logout") &&
      response.request().method() === "POST"
  );

  // Click Logout
  await logoutButton.click();

  const response = await logoutRequest;

  // Verify API success
  expect(response.ok()).toBeTruthy();

  // Verify redirect
  await expect(page).toHaveURL(/\/login$/);

  // Verify guest navigation appears
  await expect(
    page.getByRole("link", { name: "Join CircleUp" })
  ).toBeVisible();

  // Verify authenticated profile menu disappears
  await expect(
    page.getByRole("button", { name: "Open profile menu" })
  ).toHaveCount(0);
});

test("Unauthenticated user cannot access profile", async ({ page }) => {
  // Start without an authenticated session
  await page.context().clearCookies();

  // Try accessing protected profile page
  await page.goto("/profile");

  // Should redirect to login
  await expect(page).toHaveURL(/\/login$/);

  // Login page should appear
  await expect(
    page.getByRole("heading", { name: /Welcome Back/i })
  ).toBeVisible();
});

test("User session persists after page refresh", async ({ page }) => {
  test.skip(!email || !password, "Test credentials are not configured.");

  await page.goto("/login");

  await page.locator("#login-email").fill(email!);
  await page.locator("#login-password").fill(password!);

  await page.getByRole("button", { name: "Login" }).click();

  await expect(page).toHaveURL("http://localhost:5173/");

  // Refresh the browser
  await page.reload();

  // User should remain authenticated
  await expect(
    page.getByRole("button", { name: "Open profile menu" })
  ).toBeVisible();

  await expect(page).toHaveURL("http://localhost:5173/");
});

test("Authenticated user cannot access login page", async ({ page }) => {
  test.skip(!email || !password, "Test credentials are not configured.");

  // Log in first
  await page.goto("/login");

  await page.locator("#login-email").fill(email!);
  await page.locator("#login-password").fill(password!);

  await page.getByRole("button", { name: "Login" }).click();

  await expect(page).toHaveURL("http://localhost:5173/");

  // Try accessing login page while authenticated
  await page.goto("/login");

  // Should be redirected to home
  await expect(page).toHaveURL("http://localhost:5173/");

  // Confirm authenticated navigation is visible
  await expect(
    page.getByRole("button", { name: "Open profile menu" })
  ).toBeVisible();
});

test("Unauthenticated user can access signup page", async ({ page }) => {
  await page.goto("/signup");

  await expect(page).toHaveURL(/\/signup$/);

  await expect(
    page.getByRole("heading", { name: /Create Your Account/i })
  ).toBeVisible();

  await expect(page.locator("#signup-name")).toBeVisible();
  await expect(page.locator("#signup-email")).toBeVisible();
  await expect(page.locator("#signup-password")).toBeVisible();
  await expect(page.locator("#signup-confirm-password")).toBeVisible();
});

test("Signup password visibility toggle works", async ({ page }) => {
  await page.goto("/signup");

  const password = page.locator("#signup-password");

  await expect(password).toHaveAttribute("type", "password");

  await page.getByRole("button", { name: "Show password" }).click();

  await expect(password).toHaveAttribute("type", "text");

  await page.getByRole("button", { name: "Hide password" }).click();

  await expect(password).toHaveAttribute("type", "password");
});

test("Signup rejects mismatched passwords", async ({ page }) => {
  await page.goto("/signup");

  await page.locator("#signup-name").fill("Playwright User");
  await page.locator("#signup-email").fill("test@example.com");
  await page.locator("#signup-password").fill("password123");
  await page.locator("#signup-confirm-password").fill("different123");

  await page.getByRole("button", { name: "Create Account" }).click();

  await expect(page.getByRole("alert")).toHaveText(
    "Passwords do not match."
  );
});

test("Signup requires at least one interest", async ({ page }) => {
  await page.goto("/signup");

  await page.locator("#signup-name").fill("Playwright User");
  await page.locator("#signup-email").fill("test@example.com");
  await page.locator("#signup-password").fill("password123");
  await page.locator("#signup-confirm-password").fill("password123");

  await page.getByRole("button", { name: "Create Account" }).click();

  await expect(page.getByRole("alert")).toHaveText(
    "Please select at least one interest."
  );
});

test("Signup requires acceptance of terms", async ({ page }) => {
  await page.goto("/signup");

  await page.locator("#signup-name").fill("Playwright User");
  await page.locator("#signup-email").fill("test@example.com");
  await page.locator("#signup-password").fill("password123");
  await page.locator("#signup-confirm-password").fill("password123");

  await page.getByRole("button", { name: "Technology" }).click();

  await page.getByRole("button", { name: "Create Account" }).click();

  await expect(page.getByRole("alert")).toHaveText(
    "Please accept the Terms and Conditions."
  );
});

test("Explore page loads correctly", async ({ page }) => {
  await page.goto("/explore");

  await expect(
    page.getByRole("heading", { name: /Find Your People/i })
  ).toBeVisible();

  await expect(
    page.getByRole("textbox", { name: "Search communities" })
  ).toBeVisible();

  await expect(
    page.getByRole("heading", { name: "Browse by Category" })
  ).toBeVisible();
});

test("Community search displays empty state for unmatched search", async ({ page }) => {
  test.skip(!email || !password, "Test credentials are not configured.");

  // Login
  await page.goto("/login");

  await page.locator("#login-email").fill(email!);
  await page.locator("#login-password").fill(password!);
  await page.getByRole("button", { name: "Login" }).click();

  await expect(
    page.getByRole("button", { name: "Open profile menu" })
  ).toBeVisible();

  // Search communities
  await page.goto("/explore");

  await page.getByRole("textbox", { name: "Search communities" })
    .fill("xyz-no-community-12345");

  await expect(
    page.getByRole("heading", { name: "Search Results" })
  ).toBeVisible();

  // Confirm API authorization succeeded
await expect(
  page.getByText("Not authorized. Please log in.")
).toHaveCount(0);

// Confirm no matching communities were found
await expect(
  page.getByRole("heading", { name: "No communities found" })
).toBeVisible();

});

test("Community category filter works", async ({ page }) => {
  await page.goto("/explore");

  const gamingButton = page.getByRole("button", { name: "Gaming" });

  await gamingButton.click();

  await expect(gamingButton).toHaveAttribute("aria-pressed", "true");

  await expect(
    page.getByRole("heading", { name: "Gaming", exact: true })
  ).toBeVisible();
});

test("My Communities page loads correctly", async ({ page }) => {
  test.skip(!email || !password, "Test credentials are not configured.");

  await page.goto("/login");

  await page.locator("#login-email").fill(email!);
  await page.locator("#login-password").fill(password!);

  await page.getByRole("button", { name: "Login" }).click();

  await expect(
    page.getByRole("button", { name: "Open profile menu" })
  ).toBeVisible();

  await page.goto("/my-communities");

  await expect(
    page.getByRole("heading", { name: /Your people/i })
  ).toBeVisible();

  await expect(
    page.getByRole("heading", { name: "Communities you've joined" })
  ).toBeVisible();
});

test("Create Community validates required fields", async ({ page }) => {
  test.skip(!email || !password, "Test credentials are not configured.");

  await page.goto("/login");

  await page.locator("#login-email").fill(email!);
  await page.locator("#login-password").fill(password!);

  await page.getByRole("button", { name: "Login" }).click();

  await expect(
    page.getByRole("button", { name: "Open profile menu" })
  ).toBeVisible();

  await page.goto("/communities/create");

  await expect(
    page.getByRole("heading", { name: "Create Your Community" })
  ).toBeVisible();

  await page.getByRole("button", { name: "Create Community" }).click();

  await expect(page.getByText("Community name is required.")).toBeVisible();

  await expect(
    page.getByText("Community description is required.")
  ).toBeVisible();

  await expect(
    page.getByText("Please select a community category.")
  ).toBeVisible();
});

test("Community details page loads correctly", async ({ page }) => {
  test.skip(!email || !password, "Test credentials are not configured.");

  await page.goto("/login");
  await page.locator("#login-email").fill(email!);
  await page.locator("#login-password").fill(password!);
  await page.getByRole("button", { name: "Login" }).click();

  await expect(
    page.getByRole("button", { name: "Open profile menu" })
  ).toBeVisible();

  await page.goto("/explore");

  // Open the first available community.
  const communityCard = page.locator('a[href^="/community/"]').first();

  await expect(communityCard).toBeVisible();
  await communityCard.click();

  await expect(page).toHaveURL(/\/community\/[a-f0-9]+/i);

  // Verify that the community details page displays its heading.
  await expect(
    page.locator("main").getByRole("heading", { level: 1 })
  ).toBeVisible();
});



