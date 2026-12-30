import { useRouteError } from "react-router";
import styles from "./ErrorPage.module.css";

export default function ErrorPage() {
  const error: unknown = useRouteError();
  console.error(error);

  const message =
    error instanceof Error
      ? error.message
      : error instanceof Response
        ? error.statusText || `HTTP ${error.status}`
        : "Check the developer console for more information.";

  return (
    <main className={styles.page}>
      <section className={styles.card} role="alert" aria-labelledby="error-title">
        <span className={styles.icon} aria-hidden="true">!</span>
        <p className={styles.eyebrow}>Application error</p>
        <h1 className={styles.title} id="error-title">
          Something went wrong
        </h1>
        <p className={styles.description}>
          The page encountered an unexpected error. Please try reloading.
        </p>
        <pre className={styles.errorDetails}>{message}</pre>
        <button
          className={styles.reloadButton}
          type="button"
          onClick={() => window.location.reload()}
        >
          Reload page
        </button>
      </section>
    </main>
  );
}