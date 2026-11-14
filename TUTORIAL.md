# Getting Started: A Tutorial for the Remix V3 Monorepo

Welcome! This tutorial will guide you through the architecture and key packages of this repository. The goal is to understand the core philosophy, see how the different pieces fit together, and learn how to use them by exploring the `bookstore` demo application.

## Curriculum

* **Chapter 1: The Big Picture - Philosophy and Structure**
* **Chapter 2: Handling Requests with `fetch-router`**
* **Chapter 3: Powering the Server with `node-fetch-server`**
* **Chapter 4: Using Middleware for Cross-Cutting Concerns**
* **Chapter 5: Managing Forms and Streaming File Uploads**
* **Chapter 6: A Tour of the Core Utility Packages**
* **Chapter 7: Putting It All Together - A Bookstore Demo Walkthrough**

---

## Chapter 1: The Big Picture - Philosophy and Structure

**Objective:** Get a high-level overview of the repository's design principles and layout.

### 1.1 Core Philosophy

This repository is built on a set of principles outlined in the main `README.md` file. The key takeaways are:

* **Build on Web APIs:** The packages prioritize using web-standard APIs like `fetch`, `Request`, `Response`, and `ReadableStream`. This ensures code is portable across different JavaScript runtimes (Node.js, Deno, Bun, Cloudflare Workers).
* **Demand Composition:** Each package has a single, well-defined responsibility and can be used independently. They are designed to be composed together to build larger applications.
* **Runtime First:** APIs are designed to work without requiring a complex build step or compiler.

### 1.2 Monorepo Structure

The repository is organized as a `pnpm` workspace. The most important directories are:

* `packages/`: Contains all the individual, publishable packages that form the core of the framework. Each is a self-contained unit with its own source code, tests, and documentation.
* `demos/`: Contains example applications that demonstrate how to use the packages together. The `bookstore` demo is a comprehensive example that we will refer to throughout this tutorial.
* `scripts/`: Holds utility scripts for managing the monorepo, such as publishing releases.

---

## Chapter 2: Handling Requests with `fetch-router`

**Objective:** Understand how routing is defined, how requests are matched to code, and how responses are generated.

### 2.1 What is `fetch-router`?

The heart of the application is the `@remix-run/fetch-router` package. It's a minimal router built on the Web Fetch API.

* **Location:** `packages/fetch-router/`

### 2.2 Defining Routes

Routes are defined declaratively in a single file, creating a type-safe map of your application's URLs.

* **Location:** `demos/bookstore/routes.ts`

The `route`, `resources`, and `formAction` helpers from `@remix-run/fetch-router` are used to build a nested object. This object not only defines the URL patterns and HTTP methods but also serves as a utility for generating type-safe links.

```typescript
// demos/bookstore/routes.ts
import { route, resources } from '@remix-run/fetch-router'

export let routes = route({
  // A simple static route
  home: '/',

  // Nested routes for books
  books: {
    index: '/books',
    show: '/books/:slug', // A route with a dynamic parameter
  },

  // Full CRUD routes for a resource
  admin: route('/admin', {
    index: '/',
    books: resources('books', { param: 'bookId' }),
  }),
})
```

### 2.3 Connecting Routes to Handlers

The router connects the route map to the code that handles those routes.

* **Location:** `demos/bookstore/app/router.ts`

1. `createRouter()` initializes a new router.
2. `router.map(routes.admin, adminHandlers)` connects a branch of the route map (`routes.admin`) to its corresponding handler module (`adminHandlers`).
3. The structure of the `adminHandlers` object must match the structure of the `routes.admin` object.

```typescript
// demos/bookstore/app/router.ts
import { createRouter } from '@remix-run/fetch-router';
import { routes } from '../routes.ts';
import adminHandlers from './admin.tsx';
import booksHandlers from './books.tsx';

// Create the router instance
export let router = createRouter();

// Map route definitions to their handler implementations
router.map(routes.books, booksHandlers);
router.map(routes.admin, adminHandlers);
```

### 2.4 Writing Route Handlers

A handler is a function that receives a `RequestContext` and returns a `Response`.

* **Location:** `demos/bookstore/app/books.tsx`

The `RequestContext` object gives you access to everything you need:

* `context.request`: The original `Request` object.
* `context.url`: The `URL` object for the request.
* `context.params`: An object containing dynamic parameters from the URL (e.g., `{ slug: '...' }`).
* `context.formData`: A `FormData` object if the request was a form submission.
* `context.storage`: A key-value store for sharing data between middleware and handlers.

You can use helpers like `html()`, `json()`, and `redirect()` to easily create `Response` objects.

```typescript
// demos/bookstore/app/books.tsx
import type { RouteHandlers } from '@remix-run/fetch-router';
import { getBookBySlug } from './models/books.ts';
import { render } from './utils/render.ts'; // A helper that uses html()

export default {
  // ...
  handlers: {
    // This handler corresponds to routes.books.show
    show({ params }) {
      // `params` is typed based on the route definition!
      let book = getBookBySlug(params.slug);

      if (!book) {
        return new Response('Not Found', { status: 404 });
      }

      // render() is a project-specific helper that ultimately returns
      // a streaming HTML response.
      return render(
        <Layout>
          <h1>{book.title}</h1>
        </Layout>
      );
    },
  },
} satisfies RouteHandlers<typeof routes.books>;
```

---

## Chapter 3: Powering the Server with `node-fetch-server`

**Objective:** Understand how the web-standard router is hosted in a Node.js environment.

### 3.1 What is `node-fetch-server`?

This package is a small adapter that allows a `fetch`-based application to run on a standard Node.js `http` server. It bridges the gap between Node's `(req, res)` callback pattern and the `(request) => response` pattern of the Fetch API.

* **Location:** `packages/node-fetch-server/`

### 3.2 The Entry Point: `server.ts`

The application's entry point uses `createRequestListener` to wrap the router. This wrapper converts incoming Node.js `IncomingMessage` objects into web `Request` objects, passes them to the router, and then streams the resulting `Response` back to the client.

* **Location:** `demos/bookstore/server.ts`

```typescript
// demos/bookstore/server.ts
import * as http from 'node:http';
import { createRequestListener } from '@remix-run/node-fetch-server';
import { router } from './app/router.ts'; // The router we defined earlier

// Create a standard Node.js HTTP server
let server = http.createServer(
  // Wrap our router in the request listener
  createRequestListener(async (request) => {
    try {
      // Pass the web Request to the router's fetch method
      return await router.fetch(request);
    } catch (error) {
      console.error(error);
      return new Response('Internal Server Error', { status: 500 });
    }
  }),
);

server.listen(44100, () => {
  console.log(`Bookstore is running...`);
});
```

---

## Chapter 4: Using Middleware for Cross-Cutting Concerns

**Objective:** Learn how to intercept requests to perform actions like authentication, logging, or adding context.

### 4.1 Middleware Explained

Middleware are functions that run before your route handlers. They can inspect the request, modify the context, or even return a response early to short-circuit the request.

* **Location:** `packages/fetch-router/src/lib/middleware.ts`

A middleware function has the signature `(context, next) => { ... }`. It is responsible for calling `await next()` to pass control to the next function in the chain (either another middleware or the final route handler).

### 4.2 Applying Middleware

Middleware can be applied at different levels in `demos/bookstore/app/router.ts` and the handler files.

1. **Globally:** Use `router.use()` to apply middleware to every single request.

    ```typescript
    // demos/bookstore/app/router.ts
    router.use(storeContext); // Applies AsyncLocalStorage
    router.use(logger());     // Logs every request
    ```

2. **To a Route Group:** Pass a `use` array when mapping a group of routes. This is perfect for protecting an entire section of your site, like an admin dashboard.

    ```typescript
    // demos/bookstore/app/admin.tsx
    export default {
      // These middleware run for all /admin/* routes
      use: [requireAuth, requireAdmin],
      handlers: {
        // ...admin handlers
      },
    }
    ```

### 4.3 Practical Examples

The bookstore demo provides excellent examples of middleware:

* `app/middleware/context.ts`: Uses Node's `AsyncLocalStorage` to store the request context, making it globally accessible via `getContext()` without prop-drilling.
* `app/middleware/auth.ts`: The `requireAuth` middleware checks for a valid session and redirects to the login page if the user is not authenticated.
* `app/middleware/admin.ts`: The `requireAdmin` middleware checks if the authenticated user has the 'admin' role, returning a `403 Forbidden` response if they don't.

---

## Chapter 5: Managing Forms and Streaming File Uploads

**Objective:** Understand the memory-efficient approach to handling file uploads.

### 5.1 The Problem with Standard `request.formData()`

The standard `request.formData()` method buffers entire file uploads into memory, which can easily crash your server if large files are uploaded. This monorepo provides a streaming solution.

### 5.2 The Streaming Pipeline

Several packages work together to solve this problem:

1. **`@remix-run/multipart-parser`**: A low-level, efficient streaming parser for `multipart/form-data` payloads.
2. **`@remix-run/form-data-parser`**: A higher-level wrapper that uses `multipart-parser`. It provides a `parseFormData` function that accepts an `uploadHandler`.
3. **`@remix-run/lazy-file`**: Creates a `File` object whose content is read from a stream on-demand, not held in memory.
4. **`@remix-run/file-storage`**: Provides a simple key/value storage API for `File` objects. The `LocalFileStorage` implementation streams uploads directly to disk.

### 5.3 The Bookstore Implementation

In the bookstore demo, this pipeline is configured in `app/router.ts`:

* **Location:** `demos/bookstore/app/router.ts` and `demos/bookstore/app/utils/uploads.ts`

```typescript
// demos/bookstore/app/router.ts
import { uploadHandler } from './utils/uploads.ts';

// The uploadHandler is passed to the router's configuration.
export let router = createRouter({ uploadHandler });
```

The `uploadHandler` streams the file to a temporary directory on the server using `LocalFileStorage` and returns a public URL path for the stored file. This happens entirely outside of the main route handler logic, keeping it clean and focused.

```typescript
// demos/bookstore/app/utils/uploads.ts
import { LocalFileStorage } from '@remix-run/file-storage/local';

// Configure storage to save files to a `tmp/uploads` directory.
export const uploadsStorage = new LocalFileStorage(/* ... */);

export async function uploadHandler(file: FileUpload): Promise<string> {
  // ... generate a unique key ...

  // Stream the file to local storage. Memory usage is minimal.
  await uploadsStorage.set(key, file);

  // Return a public URL path to be used in the FormData.
  return `/uploads/${key}`;
}
```

---

## Chapter 6: A Tour of the Core Utility Packages

**Objective:** Get a quick overview of the other foundational packages.

* **`@remix-run/route-pattern`** (`packages/route-pattern/`)
  * This is the library that parses and matches the URL pattern strings.
  * It's more powerful than the standard `URLPattern` because it can generate URLs, handle pathname-only matching more easily, and match against search parameters.
  * See `decisions/001-route-pattern-vs-url-pattern.md` for a detailed comparison.

* **`@remix-run/headers`** (`packages/headers/`)
  * Provides a `SuperHeaders` class that extends the standard `Headers` object.
  * It adds type-safe accessors for complex headers like `Set-Cookie`, `Cache-Control`, and `Content-Type`, saving you from manual string parsing.

---

## Chapter 7: Putting It All Together - A Bookstore Demo Walkthrough

**Objective:** Trace a full request-response lifecycle to solidify your understanding.

### 7.1 Request: Viewing a book page (`GET /books/heavy-metal`)

1. A `GET` request arrives at the Node.js server (`server.ts`).
2. `createRequestListener` converts it to a web `Request` and passes it to `router.fetch()`.
3. The router in `router.ts` matches the pathname against `routes.books.show` (`/books/:slug`).
4. The global middleware from `router.ts` run (`storeContext`, `logger`).
5. The `books.tsx` module's middleware runs (`loadAuth`).
6. The `show` handler in `books.tsx` is executed. The `params` object is `{ slug: 'heavy-metal' }`.
7. The handler calls `getBookBySlug('heavy-metal')` from `models/books.ts` to get the book data.
8. The data is passed to JSX components defined in `layout.tsx` and `books.tsx`.
9. The `render` utility (`app/utils/render.ts`) streams the final HTML back as the body of a `Response` object.
10. `node-fetch-server` streams this response back to the client.

### 7.2 Request: Adding a book to the cart (`POST /cart/api/add`)

1. The user clicks "Add to Cart", submitting a form via a `POST` request.
2. The request is processed by the router, which matches `routes.cart.api.add`.
3. Middleware runs as before.
4. The `add` handler in `cart.tsx` is executed.
5. The handler accesses the submitted `bookId` from `context.formData`.
6. It calls `addToCart()` from `models/cart.ts` to update the in-memory cart data, which is associated with a session ID.
7. The handler returns a `redirect('/cart')` response.
8. The browser receives the 302 redirect and makes a new `GET` request to `/cart`, starting a new lifecycle to display the updated cart page.

Of course. Let's continue building out the tutorial. The next chapters will dive into the more advanced and unique aspects of this repository, focusing on how it achieves modern, interactive user experiences while maintaining a server-centric architecture.

***

## Chapter 8: Frontend Interactivity with Frames and Hydration

**Objective:** Understand the repository's unique approach to client-side interactivity, which avoids the complexity of a full Single-Page Application (SPA) by using "Frames" and "Hydrated Components".

This is one of the most powerful ideas in the repository. Instead of sending a large JavaScript bundle to the client to render the entire UI, the server sends HTML. Interactivity is then added to small, isolated parts of the page.

### 8.1 The Concept: Server-Side Rendering with a Twist

The application renders HTML on the server first for a fast initial load. Then, a tiny client-side script takes over to handle user interactions. Instead of fetching JSON and rendering components on the client, it asks the server for pre-rendered HTML for *just the part of the page that needs to change*.

This is made possible by two key primitives from the `@remix-run/dom` package: `<Frame>` and `hydrated()`.

### 8.2 `<Frame>` Components: Loading Content Asynchronously

A `<Frame>` is a component that acts as a placeholder. It declaratively loads its content from a URL.

* **Location:** `demos/bookstore/app/marketing.tsx`

On the homepage, the featured books are not rendered directly. Instead, `<Frame>` components are used, each pointing to a URL that will render a single `BookCard`.

```tsx
// demos/bookstore/app/marketing.tsx
import { Frame } from '@remix-run/dom';
import { routes } from '../routes.ts';

// ...
<div class="grid">
  <Frame src={routes.fragments.bookCard.href({ slug: 'bbq' })} />
  <Frame src={routes.fragments.bookCard.href({ slug: 'heavy-metal' })} />
  <Frame src={routes.fragments.bookCard.href({ slug: 'three-ways' })} />
</div>
```

During the initial server render, the rendering engine sees these `<Frame>` components and automatically calls a `resolveFrame` function to fetch the HTML for that URL and embed it directly into the main page.

* **Location:** `demos/bookstore/app/utils/render.ts` and `demos/bookstore/app/utils/frame.tsx`

### 8.3 Hydrated Components: Bringing Interactivity to Life

Static content is great, but what about interactive elements like an image carousel or an "Add to Cart" button? This is where the `hydrated()` function from `@remix-run/dom` comes in.

A hydrated component is composed of two parts:

1. **The Controller:** A function that runs *only on the client*. It holds the component's state and defines the logic for handling events. It can call `this.update()` to trigger a re-render of its view.
2. **The View:** A function that returns JSX. This function runs on the server for the initial render and then runs again on the client whenever `this.update()` is called.

Let's look at the `ImageCarousel`.

* **Location:** `demos/bookstore/app/assets/image-carousel.tsx`

```typescript
// demos/bookstore/app/assets/image-carousel.tsx
import { type Remix, hydrated } from '@remix-run/dom';

export const ImageCarousel = hydrated(
  // A unique URL that identifies this component's code
  routes.assets.href({ path: 'image-carousel.js#ImageCarousel' }),

  // The "Controller" function (client-only)
  function (this: Remix.Handle) {
    let index = 0; // Component state

    // Logic to update state
    let goNext = (total: number) => {
      if (index >= total - 1) return;
      index = index + 1;
      this.update(); // Trigger a re-render
    };
    // ...

    // The "View" function (runs on server and client)
    return ({ images }: { images: string[] }) => {
      return (
        <div>
          {/* ... JSX that uses the `index` state ... */}
          <button on={press(() => goNext(images.length))}>Next</button>
        </div>
      );
    };
  },
);
```

### 8.4 The Client-Side Engine: `entry.tsx`

This entire system is bootstrapped by a small script that runs on the client.

* **Location:** `demos/bookstore/app/assets/entry.tsx`

The `createFrame(document, { ... })` function initializes the client-side runtime. It's configured with two important functions:

* `loadModule`: Tells the runtime how to dynamically `import()` the JavaScript code for a hydrated component when it becomes visible on the screen.
* `resolveFrame`: Tells the runtime how to fetch new HTML content for a `<Frame>` when it needs to be updated.

### 8.5 Tying It All Together: The `CartButton`

The `CartButton` is the ultimate example of this architecture in action.

* **Location:** `demos/bookstore/app/assets/cart-button.tsx`

1. It is a `hydrated()` component, so it has client-side logic.
2. It wraps a standard HTML `<form>`.
3. It uses an event listener from `@remix-run/events` (`dom.submit`) to intercept the form's `submit` event.
4. Inside the event handler, it calls `event.preventDefault()` to stop the browser's default full-page navigation.
5. It uses the standard `fetch` API to send the form data to the server endpoint. This updates the user's cart in the backend.
6. Crucially, after the fetch completes, it calls `this.frame.reload()`. This tells the parent `<Frame>` (the `BookCard` fragment) to reload its content from the server.
7. The server re-renders the `BookCard`, now seeing that the book is in the cart, and renders the button as "Remove from Cart".
8. The client-side runtime receives this new HTML and seamlessly swaps the old `BookCard` with the new one.

The result is an interactive experience with the network efficiency of server-rendered components and the developer ergonomics of a component-based model.

---

## Chapter 9: The Data Layer - Models and State Management

**Objective:** Understand how the demo application manages its data and user sessions.

### 9.1 Data-Layer Agnostic

The framework itself is completely agnostic about your data layer. You can use a database, an ORM, a file system, or, as in the case of the demo, a simple in-memory store.

### 9.2 The `models/` Directory

All data access logic for the bookstore demo is centralized in the `demos/bookstore/app/models/` directory.

* `books.ts`: Functions for fetching, creating, and updating books.
* `users.ts`: Functions for user authentication and management.
* `cart.ts`: Logic for managing shopping carts, which are tied to a session ID.
* `orders.ts`: Functions for creating and retrieving orders.

These are just plain TypeScript modules that export functions. In a real-world application, you would replace the in-memory arrays and `Map` objects with calls to your database.

### 9.3 Session Management

Session management is handled server-side. The implementation is simple but effective for the demo's purpose.

* **Location:** `demos/bookstore/app/utils/session.ts`

1. When a user first visits, `getSessionId()` creates a unique, random session ID.
2. `setSessionCookie()` sends this ID to the browser in a `Set-Cookie` header.
3. On subsequent requests, the browser sends the `sessionId` cookie back.
4. An in-memory `Map` called `sessions` is used to store data associated with that session ID, such as the `userId` after a successful login.
5. The `login()` and `logout()` functions simply add or remove the `userId` from the session data.

---

## Chapter 10: Testing and Tooling

**Objective:** Learn how to run, test, and develop within the repository.

### 10.1 Running the Demo

The demo is a Node.js application that uses `tsx` to execute TypeScript files directly without a separate build step.

* **Location:** `demos/bookstore/package.json`

You can find the relevant commands in the `"scripts"` section:

* `"dev"`: Starts the server in development mode with a file watcher.
* `"start"`: Starts the server for production.
* `"test"`: Runs the test suite.

### 10.2 A New Paradigm for Testing

Because the entire framework is built on the standard Fetch API, writing tests is incredibly straightforward. You don't need a browser or a complex testing harness like Playwright or Cypress for most logic.

You can test your entire application—including routing, middleware, and handlers—by directly calling the router's `fetch()` method in your tests.

* **Location:** `demos/bookstore/test/helpers.ts`

The `loginAsAdmin` helper function demonstrates this pattern perfectly. It creates a `POST` request to the login route, simulates a form submission, and captures the `sessionId` cookie from the redirect response. This session ID can then be used in subsequent test requests to simulate an authenticated admin user.

```typescript
// demos/bookstore/test/helpers.ts

export async function loginAsAdmin(router: any): Promise<string> {
  // Create a new Request object and send it directly to the router.
  let loginResponse = await router.fetch('http://localhost:3000/login', {
    method: 'POST',
    body: new URLSearchParams({ email: 'admin@bookstore.com', password: 'admin123' }),
    redirect: 'manual', // Prevent the test from following the redirect
  });

  // Extract the session cookie from the response headers.
  let sessionId = getSessionCookie(loginResponse);
  if (!sessionId) {
    throw new Error('Failed to get session cookie');
  }

  return sessionId;
}
```

This approach allows you to write fast, reliable, and easy-to-debug integration tests for your server-side logic.

---

## Conclusion: What to Explore Next

You now have a solid foundation for understanding the architecture and core principles of this repository. The best way to learn more is to start experimenting.

* **Modify the Bookstore:** Try adding a new feature, like book reviews. This will involve:
  * Adding a new route in `routes.ts`.
  * Creating a `reviews.ts` model.
  * Building a new handler file, `reviews.tsx`.
  * Mapping the new handler in `router.ts`.
* **Explore the Packages:** Dive into the `packages/` directory and read the `README.md` for each package. They contain detailed API documentation and usage examples.
* **Build Something New:** Try building a small application from scratch using `@remix-run/fetch-router` and `@remix-run/node-fetch-server`. This will cement your understanding of the core concepts.

Remember the key principles: compose simple, web-standard tools to build powerful applications. Happy coding

## How this was built

Built with Gemini 2.5 Pro using context from

```bash
npx -y repomix --copy --remote https://github.com/remix-run/remix --ignore "packages/tar-parser/**/*,**/*test.ts"
```

with this system prompt:

> For someone new to this repository.  Please help me first build a tutorial with chapters.  I want to understand the major components and ideas, understand where the live in the repo and how to use it.   First build out the curriculum and tutorial chapters in Markdown format

---
