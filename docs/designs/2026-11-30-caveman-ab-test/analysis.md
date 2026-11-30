## Per arm

| Metric | A baseline | B Read less | B vs A | C Say less | C vs A |
|---|---:|---:|---:|---:|---:|
| Runs | 20 | 20 | 0.0% | 20 | 0.0% |
| Total input_tokens | 186 | 202 | 8.6% | 164 | -11.8% |
| Median input_tokens | 8 | 8 | 0.0% | 8 | 0.0% |
| Total cache_creation_input_tokens | 484,919 | 451,543 | -6.9% | 510,637 | 5.3% |
| Median cache_creation_input_tokens | 26,133 | 22206.5000 | -15.0% | 26,970 | 3.2% |
| Total cache_read_input_tokens | 2,705,891 | 2,617,436 | -3.3% | 2,380,587 | -12.0% |
| Median cache_read_input_tokens | 112,806 | 95,499 | -15.3% | 114,605 | 1.6% |
| Total output_tokens | 29,076 | 27,851 | -4.2% | 23,800 | -18.1% |
| Median output_tokens | 1,111 | 1,097 | -1.3% | 878.5000 | -20.9% |
| Total tokens processed (all 4 types) | 3,220,072 | 3,097,032 | -3.8% | 2,915,188 | -9.5% |
| Total cost USD | 2.5014 | 2.3468 | -6.2% | 2.5189 | 0.7% |
| Median cost USD | 0.1295 | 0.1118 | -13.7% | 0.1310 | 1.1% |
| Median turns | 4 | 4.5000 | 12.5% | 4 | 0.0% |
| Median tool calls | 3 | 3.5000 | 16.7% | 3 | 0.0% |
| Median wall time s | 13.8660 | 35.0145 | 152.5% | 14.4490 | 4.2% |
| Passed | 20 | 20 | 0.0% | 19 | -5.0% |
| Recoveries (retrieve calls) | 0 | 0 | n/a | 0 | n/a |
| Errors / no result | 0 | 0 | n/a | 0 | n/a |
| Blind quality avg (1-5) | 4.70 | 4.75 | | 4.77 | |
| — correctness | 4.65 | 4.75 | | 4.70 | |
| — completeness | 4.90 | 4.95 | | 4.90 | |
| — clarity | 4.55 | 4.55 | | 4.70 | |

## Per task (each cell: pass count / runs, mean cost USD, mean output tokens, min–max cost)

| Task | Kind | A | B | C |
|---|---|---|---|---|
| t1 | code reading | 2/2, $0.079, 637 out, $0.063–$0.096 | 2/2, $0.090, 869 out, $0.077–$0.102 | 2/2, $0.083, 495 out, $0.063–$0.103 |
| t2 | failing test fix | 2/2, $0.132, 2119 out, $0.087–$0.176 | 2/2, $0.133, 2439 out, $0.130–$0.136 | 2/2, $0.129, 1923 out, $0.112–$0.146 |
| t3 | noisy log diagnosis | 2/2, $0.131, 1422 out, $0.128–$0.134 | 2/2, $0.112, 1255 out, $0.111–$0.112 | 2/2, $0.137, 1245 out, $0.128–$0.145 |
| t4 | noisy tool output | 2/2, $0.100, 356 out, $0.091–$0.109 | 2/2, $0.095, 553 out, $0.093–$0.097 | 2/2, $0.116, 215 out, $0.115–$0.116 |
| t5 | doc question | 2/2, $0.108, 803 out, $0.108–$0.108 | 2/2, $0.101, 754 out, $0.098–$0.103 | 2/2, $0.111, 514 out, $0.108–$0.114 |
| t6 | small refactor | 2/2, $0.173, 3407 out, $0.171–$0.176 | 2/2, $0.156, 2657 out, $0.147–$0.164 | 1/2, $0.160, 2845 out, $0.157–$0.163 |
| t7 | feature edit | 2/2, $0.151, 2294 out, $0.149–$0.154 | 2/2, $0.133, 1833 out, $0.129–$0.137 | 2/2, $0.155, 2129 out, $0.153–$0.157 |
| t8 | failing test fix | 2/2, $0.155, 2523 out, $0.131–$0.180 | 2/2, $0.156, 2529 out, $0.140–$0.171 | 2/2, $0.138, 1685 out, $0.134–$0.143 |
| t9 | data question | 2/2, $0.086, 281 out, $0.085–$0.088 | 2/2, $0.093, 446 out, $0.088–$0.098 | 2/2, $0.092, 176 out, $0.092–$0.092 |
| t10 | lookup in a big file | 2/2, $0.134, 699 out, $0.131–$0.138 | 2/2, $0.106, 593 out, $0.095–$0.117 | 2/2, $0.139, 676 out, $0.134–$0.145 |

## Failures

- C-t6-r2: validate_sku defined=True; regex occurrences=1; ran=45 unexpected_failures=[]; hidden ok=False; FAILED (errors=1)
