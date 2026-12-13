# False Position Method – Numerical Computation

A web-based implementation of the **False Position Method (Regula Falsi)** for finding the roots of nonlinear equations.

## Features

- Enter mathematical equations using MathLive.
- Define the initial interval.
- Set the desired calculation tolerance.
- Display mathematical formulas with proper notation.
- Interactive and responsive user interface.
- Step-by-step numerical computation results.

## Tech Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- MathLive
- Lucide React

## Method

The False Position Method is a numerical root-finding algorithm that estimates a root by drawing a secant line between two points and finding its intersection with the x-axis.

The approximation formula is:

\[
c = \frac{a f(b) - b f(a)}{f(b) - f(a)}
\]

## Preview

![False Position Method Preview](./frontend/public/problem.png)
![False Position Method Preview](./frontend/public/preview.png)

## Getting Started

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Purpose

This project was developed as part of a Numerical Computation course to explore and visualize the False Position numerical method.
