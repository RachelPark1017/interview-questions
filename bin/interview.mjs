#!/usr/bin/env node
// bin/interview.mjs
import { createCli } from '../src/cli.mjs';

const program = createCli();
program.parse();
