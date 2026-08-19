import { useCallback, useState, type FormEvent } from 'react'
import Icon from './Icon'

/**
 * The contact form, posting to Netlify Forms.
 *
 * ── Why Netlify Forms and not a mailto ─────────────────────────────────────
 * The section used to offer only `mailto:`, which hands the visitor a problem
 * instead of a way to reach me: it opens whatever mail client the OS thinks is
 * default — frequently nothing, frequently Outlook on a machine where the user
 * only has webmail — and a meaningful share of people simply give up there. A
 * form that submits in place removes that failure mode entirely.
 *
 * Netlify Forms specifically, out of the three plausible options, because it is
 * the only one that adds no runtime dependency and puts no key in the bundle:
 * the host intercepts the POST, stores the submission, and emails it on. A
 * third-party form API would have meant a public access key shipped to every
 * visitor; a serverless function plus a transactional mail provider would have
 * meant an API key, a verified sender, and a function to keep alive. Neither is
 * worth it to receive a few messages a month.
 *
 * ── What has to be true for this to work ───────────────────────────────────
 * Netlify only knows about a form it found while parsing the built HTML, and this
 * one is rendered by React. The static stub in `index.html` is what registers it —
 * read the comment there before changing any field name in this file, and note
 * that form detection is an opt-in setting in the Netlify UI.
 *
 * This also means the form cannot succeed on `localhost`: `npm run dev` and
 * `npm run preview` have no Netlify layer, so the POST 404s and the error branch
 * below is what you will see. That is expected, not a bug to chase.
 */

/** Must equal the `name` on the detection stub in index.html. */
const FORM_NAME = 'contact'

/**
 * Netlify accepts an AJAX submission at any path on the site. `/` is the
 * documented choice and needs no route of its own.
 */
const ENDPOINT = '/'

/**
 * Discriminated union rather than three booleans.
 *
 * `isLoading`, `isSent`, and `hasError` as separate flags admit states that cannot
 * happen — sent *and* failed, submitting *and* sent — and every render then has to
 * check them in the right order to avoid rendering one. This shape makes those
 * states unrepresentable, and `detail` can only be read where it exists.
 */
type FormState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'sent' }
  | { status: 'failed'; detail: string }

function ContactForm() {
  const [state, setState] = useState<FormState>({ status: 'idle' })

  const submit = useCallback(async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    // Captured before the first `await`. React clears `currentTarget` once the
    // handler returns, so reading it after the fetch would give null.
    const form = event.currentTarget

    // Netlify does not accept JSON — only url-encoded pairs. Built by hand rather
    // than `new URLSearchParams(formData)`, which needs a cast through `unknown`
    // to typecheck; skipping non-string entries is also honest, since a File
    // could never survive this encoding anyway.
    const body = new URLSearchParams()
    for (const [key, value] of new FormData(form)) {
      if (typeof value === 'string') body.append(key, value)
    }

    setState({ status: 'submitting' })

    try {
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
      })

      // A 404 here is the normal signal that form detection is off or the stub in
      // index.html no longer matches, so it must not be swallowed as success.
      if (!response.ok) throw new Error(`the server replied ${response.status}`)

      form.reset()
      setState({ status: 'sent' })
    } catch (error) {
      setState({
        status: 'failed',
        detail: error instanceof Error ? error.message : 'the request did not complete',
      })
    }
  }, [])

  const submitting = state.status === 'submitting'

  return (
    <div className="contactFormWrap">
      {/*
        Rendered on every pass, empty most of the time, because a live region has
        to already exist in the DOM for a later change to it to be announced.
        Inserting a `role="status"` node at the same moment as its text is the
        common way to build a status message no screen reader ever reads out.
      */}
      <p className="srOnly" role="status">
        {state.status === 'sent'
          ? 'Your message was sent.'
          : state.status === 'failed'
            ? 'Your message could not be sent.'
            : ''}
      </p>

      {state.status === 'sent' ? (
        <div className="formSent">
          <span className="formSentMark" aria-hidden="true">
            <Icon name="check" size={22} />
          </span>
          <h3 className="formSentTitle">Message sent</h3>
          <p className="formSentCopy">
            It&rsquo;s in my inbox. I reply within a day &mdash; usually much sooner.
          </p>
          <button
            type="button"
            className="btn"
            data-variant="secondary"
            data-size="sm"
            onClick={() => setState({ status: 'idle' })}
          >
            Send another
          </button>
        </div>
      ) : (
        <form
          className="contactForm"
          name={FORM_NAME}
          /* `method="post"` so that if the JS handler ever throws before
             `preventDefault`, the browser's native submit still reaches Netlify
             rather than silently doing nothing. */
          method="post"
          data-netlify="true"
          data-netlify-honeypot="bot-field"
          onSubmit={submit}
          aria-labelledby="contactFormHeading"
        >
          {/* Netlify keys the stored submission off this field, not off the form's
              `name` attribute, when the form arrives over AJAX. */}
          <input type="hidden" name="form-name" value={FORM_NAME} />

          {/*
            Spam decoy. `hidden` keeps it out of the accessibility tree and out of
            the tab order — an `.srOnly` honeypot is worse than none, because it
            asks a screen reader user to skip a field that will discard their
            message if they fill it. A bot parsing the HTML still finds it.
          */}
          <p hidden>
            <label>
              Leave this field empty
              <input name="bot-field" tabIndex={-1} autoComplete="off" />
            </label>
          </p>

          <h3 className="formHeading" id="contactFormHeading">
            Send a message
          </h3>

          {/*
            Validation is the browser's: `required`, `type="email"`, and
            `maxLength` give constraint checking, an accessible error bubble, and
            correct localisation for free. A hand-rolled equivalent would be forty
            lines of state to arrive at something worse in more languages.
          */}
          <div className="formRow">
            <p className="formField">
              <label className="formLabel" htmlFor="cfName">
                Name
              </label>
              <input
                className="formInput"
                id="cfName"
                name="name"
                type="text"
                autoComplete="name"
                maxLength={80}
                placeholder="Your name"
                required
              />
            </p>

            <p className="formField">
              <label className="formLabel" htmlFor="cfEmail">
                Email
              </label>
              <input
                className="formInput"
                id="cfEmail"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={140}
                placeholder="you@company.com"
                required
              />
            </p>
          </div>

          <p className="formField">
            <label className="formLabel" htmlFor="cfSubject">
              Subject
            </label>
            <input
              className="formInput"
              id="cfSubject"
              name="subject"
              type="text"
              maxLength={140}
              placeholder="Freelance project, internship, or something else"
              required
            />
          </p>

          <p className="formField">
            <label className="formLabel" htmlFor="cfMessage">
              Message
            </label>
            <textarea
              className="formInput formTextarea"
              id="cfMessage"
              name="message"
              rows={5}
              maxLength={2000}
              placeholder="What are you building, and what would you like me to do?"
              required
            />
          </p>

          {state.status === 'failed' && (
            <p className="formError" role="alert">
              <strong>That didn&rsquo;t send.</strong> Please try again, or email me
              directly &mdash; the address is right below and always works.
              <span className="formErrorDetail">{state.detail}</span>
            </p>
          )}

          <div className="formActions">
            <button
              type="submit"
              className="btn"
              data-variant="primary"
              disabled={submitting}
              /* Tells assistive tech the control is working, which a disabled
                 attribute on its own does not communicate. */
              aria-busy={submitting}
            >
              {submitting ? 'Sending…' : 'Send message'}
              {!submitting && (
                <Icon name="arrowRight" size={18} className="btnIcon" data-nudge="right" />
              )}
            </button>

            <p className="formNote">Goes straight to my inbox. Nothing else.</p>
          </div>
        </form>
      )}
    </div>
  )
}

export default ContactForm
