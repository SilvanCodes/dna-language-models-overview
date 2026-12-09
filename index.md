---
layout: default
title: "DNA language models: pretraining characteristics"
description: "GPN, PlantCAD1/2, Botanic1 and NTv3 compared: architecture, objective, parameters, tokens seen, epochs and pretraining corpora, checked against papers, checkpoints and code."
---

<div class="elc-center" markdown="1">
<div class="elc-stack prose" markdown="1">

# DNA language models: pretraining characteristics

Compiled 2026-12-07 from the papers, verified against the released checkpoints and pretraining corpora on Hugging Face, and cross-checked against each model's public code (see [Check against the code](#check-against-the-code)). The gated `NTv3_pretrained` checkpoint and its PyTorch code were checked on 2026-12-09.

<div class="elc-box callout" markdown="1">

**Legend.**
- Plain values are stated in the paper; the location is given in the notes.
- **ᴰ** marks a value derived by us. Its derivation is in [How the numbers were derived](#how-the-numbers-were-derived).
- **ᴴ** marks a value read from the HF checkpoint, config or dataset, not from the paper.
- **ⁱ** marks a value from InstaDeep's NTv3 model documentation (`docs/nucleotide_transformer_v3.md` in instadeepai/nucleotide-transformer), not stated in that form in the paper.
- **ᶜ** marks a value confirmed in, or taken from, the model or training code (repos and commits in [Check against the code](#check-against-the-code)).
- "″" means the same as the row above.

</div>

<div class="elc-box callout" markdown="1">

**Definitions.**
- *Embedding dim* is the model width d; per-nucleotide output width in brackets where it differs (see notes).
- *Tokens seen* counts every input position processed: steps × sequences/step × sequence length. With 15% MLM masking, only about 15% of those positions enter the loss.
- *Epochs* = sequences seen ÷ training windows in the corpus.

</div>

</div>
</div>

<div class="elc-reel table-reel" markdown="1">

| Model | Architecture | Training objective | Parameters | Embedding dim | Vocab size | Total tokens seen | Epochs | Dataset size | Composition: species | Composition: sampling strategy |
|---|---|---|---| --- | --- |---|---|---|---|---|
| **GPN** (Brassicales) [1] | Dilated CNN on one-hot input, 25 conv blocks (dilated conv → GELU → LayerNorm, then Linear → GELU → LayerNorm, each residual), d=512, kernel 9, dilations 1, 2, 4, 8, 16, 32 cycled ᶜ; 512 bp input; single-nt tokens | MLM 15% (80/10/10 via the Hugging Face collator ᶜ); the training script gives soft-masked (lowercase) bases loss weight 0.1 ᶜ (the tokenizer lowercases everything, so the model input carries no case) | 65.9M ᴴ (not stated in paper) | 512 | 7: `[PAD] [MASK] [UNK] a c g t` ᴴ | 1.57 × 10¹¹ ᴰ | ≈75.5 ᴰ | 4,066,336 train windows × 512 bp = 2.08 Gbp ᴴᴰ | 8 Brassicales RefSeq genomes, one per genus: *A. thaliana, B. rapa, C. sativa, C. rubella, C. papaya, E. salsugineum, R. sativus, T. hassleriana* | Not uniform. Union of exons and promoters (1 kb upstream of TSS), each padded by 256 bp (half a window) with ±100 bp jitter ᶜ, plus an equal amount of random genome windows; 512 bp windows, 256 bp step; reverse-complement copies stored in the corpus, and each training window additionally flipped to its RC with p = 0.5 ᶜ; each genome capped at the A. thaliana window count; A. thaliana chr4 / chr5 held out for validation / test |
| **PlantCAD1** l20 [2] | Caduceus (bidirectional **Mamba1**, d_state 16 ᶜ, RC-equivariant via RCPS; forward/reverse in- and out-projections tied ᶜ), 20 layers, d=384; 512 bp input; single-nt tokens | MLM 15% (BERT 80/10/10); repeats "down-weighted and down-sampled" (weight not given in the paper; the public training script and docs use 0.1 on soft-masked bases ᶜ) | 20M (ᴴ 20.9M) | 384 (per-nt output 768 = 2·d, RC-doubled) ᴴ | 7: `[PAD] [MASK] [UNK] a c g t` ᴴ (embedding padded to 8) | 2.52 × 10¹¹ ᴰ | ≈89.6 ᴰ | 5,485,282 train windows × 512 bp = 2.81 Gbp ᴴᴰ | 16 angiosperm genomes, ~160 My: 8 Poaceae (*S. viridis, S. bicolor, T. dactyloides, P. vaginatum, H. vulgare, T. aestivum* (subgenome A only), *B. distachyon, O. sativa*) and the 8 GPN Brassicales | Whole-genome tiling, 512 bp windows, 256 bp step, then class-balanced: all CDS windows kept, non-coding down-sampled to an equal number. 5% val/test "randomly selected". The HF corpus deviates from this: see notes |
| PlantCAD1 l24 | ″ 24 layers, d=512 | ″ | 40M (ᴴ 43.6M) | 512 (output 1024) ᴴ | ″ | ″ | ″ | ″ | ″ | ″ |
| PlantCAD1 l28 | ″ 28 layers, d=768 | ″ | 112M (ᴴ 112.1M) | 768 (output 1536) ᴴ | ″ | ″ | ″ | ″ | ″ | ″ |
| PlantCAD1 l32 | ″ 32 layers, d=1024 | ″ | 225M (ᴴ 225.4M) | 1024 (output 2048) ᴴ | ″ | ″ | ″ | ″ | ″ | ″ |
| **PlantCAD2-S** [3] | Caduceus with **Mamba2** blocks ᶜ (bidirectional, RC-equivariant; forward/reverse in- and out-projections tied ᶜ), 24 layers, d=768, d_state 64 ᴴ; 8,192 bp input; single-nt tokens | MLM 15% (BERT 80/10/10); repeat positions loss-weighted 0.1 | 88M (ᴴ 88.2M) | 768 (output 1536) ᴴ | 7: `[PAD] [MASK] [UNK] a c g t` ᴴ (embedding padded to 8) | 4.03 × 10¹² ᴰ | ≈186 ᴰ (see caveat) | 2,638,656 train windows × 8,192 bp = 21.6 Gbp ᴴᴰ (27.0 Gbp incl. val/test) | 65 angiosperm genomes from Phytozome, one species per genus, "evenly distributed across angiosperm orders"; Solanaceae deliberately excluded | **Gene-centred**: ±5 kb around each annotated gene centre, cut into 8,192 bp windows with 4,096 bp step; newest assembly version, higher-N50 haplotype |
| PlantCAD2-M | ″ 48 layers, d=1024 ᴴ | ″ | 311M (ᴴ 311.2M) | 1024 (output 2048) ᴴ | ″ | ″ | ″ | ″ | ″ | ″ |
| PlantCAD2-L | ″ 48 layers, d=1536 ᴴ | ″ | 694M (ᴴ 694.4M; abstract/methods also say 676M) | 1536 (output 3072) ᴴ | ″ | ″ | ″ | ″ | ″ | ″ |
| **Botanic1-S** [4] | BiMamba2: pre-RMSNorm, then two independent (untied) Mamba2 scans, forward and time-reversed, averaged 0.5/0.5 before the residual ᶜ; not RC-equivariant; no attention; 24 layers, d=1024, head dim 64, state 128; 8,192 tokens = `<cls>` + 8,191 bp; vocabulary of 9 (ACGTN + 4 special) | Single-position MLM 15% (80/10/10; random token from ACGTN); a position with repeat fraction f gets loss weight 1 − 0.9·f | 318M (ᴴ 317.9M) | 1024 | 9: `A C G T N <unk> <pad> <mask> <cls>`; the tokenizer upper-cases input ᶜ | 314.6 × 10⁹ | ≈5.33 ᴰ | 7,207,506 windows, 59.04 Gbp (Table S20) | 320 training species (+4 held out), 102 families, 48 orders: 241 eudicots, 61 monocots, 5 magnoliids, 10 non-angiosperms (liverworts, mosses, lycophytes, 1 gymnosperm); Ensembl Plants r62 + NCBI; one species per ANI-0.05 cluster | **Functional-balanced** (manifest strategy `coding_biased` ᶜ): exons + CDS + 1 kb upstream of each transcript, merged and padded by half a window, plus an equal amount of random background (1:1, `random_interval_ratio: 1.0` ᶜ); windows with >20% N dropped; low-complexity filter `min_compression_ratio: 0.15` ᶜ; within-species MinHash dedup, k=8, 128 hashes, threshold 0.3 (65.6 → 52.1 Gbp on the ablation pool); per-genome sampling weight max(0.5, (D/D_max)^−½); whole genomes held out (random 1% of genomes = 4 ᶜ) |
| Botanic1-M | ″ 52 layers, d=1024 | ″ | 688M (ᴴ 687.5M) | 1024 | ″ | ″ | ″ | ″ | ″ | ″ |
| Botanic1-L | ″ 72 layers, d=1536 | ″ | 2.1B (ᴴ 2.111B) | 1536 | ″ | ″ | ″ | ″ | ″ | ″ |
| Botanic1-XL | ″ 80 layers, d=1792 | ″ | 3.2B (Fig. S38: 3.18B) | 1792 | ″ | 314.6 × 10⁹ (100k steps × 384 seqs) | ″ | ″ | ″ | ″ |
| **NTv3_pretrained** [5] | U-Net: 16-dim token embedding, kernel-15 conv stem (1024 ch) → initial 2× max-pool + 6 conv down-sampling blocks widening 1024→2048 ch (each followed by a 2× max-pool; 2⁷ = 128× compression) ᶜ → 14-layer transformer, d=2048, grouped-query attention (8 query / 2 KV heads, head dim 192), RoPE, GeGLU FFN (hidden 2,730) ᶜ → 7 up-sampling blocks with U-Net skips back to 1 bp ᶜ; conv blocks normalised by an RMS batch norm with a running variance ᶜ; single-nt tokens; input any multiple of 128 bp, up to 2²⁰ = 1,048,576 bp | MLM 15% (BERT 80/10/10); loss normalised by all non-padding positions | 703M (ᴴ 703,349,146 trainable; the docs and model card agree) | 2048 (transformer); per-bp output 1024 ᴴᶜ | 11: `<unk> <pad> <mask> <cls> <eos> <bos> A T C G N` (6 special, then bases at ids 6–10) ᴴ; uppercase only, no case folding ᶜ | ≈5.95 × 10¹² ᴰ (5.6 T at 8 kb + 7 × 50 B length extension) | 3.1 over the 1.8 T 8-kb subset; ≈0.74 ᴰ nominal passes over all ≈8 T unique nt | ≈8 T unique nt from OpenGenome2 (8.84 T): 6.2 T whole eukaryotic genomes (sequences > 32 kb) + 1.8 T other subsets (sequences ≥ 1 kb) | OpenGenome2: >128,000 genomes from all domains of life (prokaryotic and eukaryotic genomes, metagenomes, organelles, mRNA/ncRNA transcripts, viral sequences) | **Two-stage curriculum.** (1) 5.6 T tokens at 1–8 kb on OpenGenome2 *without* whole eukaryotic genomes (gene-enriched), length bins weighted by their token share. (2) 7 × ~50 B-token length-doubling stages, 16 kb → 1 Mb: the new length gets 40% weight, every length ≥ 5%, and ≤ 2 kb is dropped from 262 kb on. Whole eukaryotic genomes are added in this phase. Two complementary non-overlapping tilings (no padding); the original OpenGenome2 train/val/test splits |

</div>

<div class="elc-center chart-section" markdown="1">
<div class="elc-stack prose" markdown="1">

## Parameters vs tokens seen

</div>

{% include params_tokens_chart.html %}

</div>

<div class="elc-center" markdown="1">
<div class="elc-stack prose" markdown="1">

## How the numbers were derived

### GPN [1]
- **Source.** Values are from the PNAS Methods ("Pretraining") and SI Tables S1–S3.
- **Tokens seen.** SI Table S3 gives batch size 2,048, window 512, and a learning rate of 10⁻³ for 120k steps plus a 30k-step cosine decay. That makes 150k steps in total, which the Methods confirm: "trained each model for 150,000 steps". So 150,000 × 2,048 × 512 = **157,286,400,000 ≈ 1.57 × 10¹¹**.
- **Dataset size.** Not stated in the paper. It comes from the HF dataset `songlab/genomes-brassicales-balanced-v1`, queried via the datasets-server `/size` endpoint: train 4,066,336 / validation 127,748 / test 186,636 windows. Training windows × 512 = 2.08 Gbp. This is window-bp, not unique genome-bp: windows overlap by 256 bp and are augmented with the reverse complement.
- **Epochs.** 150,000 × 2,048 = 307.2 M sequences ÷ 4,066,336 = **75.5**.
- **Parameters.** The paper gives none; it only calls the model "200 times" smaller than the largest protein LM. The 65.9M is the HF safetensors parameter count of `songlab/gpn-brassicales`.
- **Variants.** Three models were trained with repeat weights 1 / 0.1 / 0; the released and default one uses 0.1. A single-genome control was trained for 12k steps.

### PlantCAD1 [2]
- **Training recipe** (PNAS Methods, p.10): "trained for 240,000 steps … global batch size of 2,048", sequence length 512, the same for all four sizes. Tokens seen = 240,000 × 2,048 × 512 = **251,658,240,000 ≈ 2.52 × 10¹¹**, of which about 3.8 × 10¹⁰ are masked positions.
- **Dataset size.** The window count is not in the main text; Dataset S1/S2 are online only. Counted from the released corpus `kuleshov-group/Angiosperm_16_genomes`: train 5,485,282 / valid 206,578 / test 265,466 windows, all exactly 512 bp. Epochs = 491.52 M ÷ 5,485,282 = **89.6**.
- **The HF corpus does not match the paper's sampling description.**
  - All 8 Brassicales assemblies have exactly 508,292 training windows each. 8 × 508,292 = 4,066,336, which is GPN's training split row for row. The Methods do say the Brassicales data were "acquired from the GPN … repository".
  - So the Brassicales half (74% of all windows) follows GPN's sampling: exons/promoters plus random windows, capped per genome, RC-augmented. Only the 8 Poaceae genomes (149k–202k windows each, strand `*`) follow the CDS/non-CDS-balanced 256 bp-step tiling.
  - Validation/test are not a purely random 5%. For A. thaliana they are exactly GPN's chr4 (valid, 127,748) and chr5 (test, 186,636). The Poaceae contribute about 8–11k windows each to valid and test.
- **Parameters.** The `.bin` checkpoints list about 2× the paper's numbers (38.6/81.4/211/427M) because the RC-equivariant weight sharing is serialised as aliased tensors. Deduplicating shared storages gives 20.9/43.6/112.1/225.4M, which matches Table 1.

### PlantCAD2 [3]
- **Training recipe** (Methods, L762–772): 240,000 steps, global batch 2,048, sequence length 8,192, the same for S/M/L. Tokens seen = 240,000 × 2,048 × 8,192 = **4,026,531,840,000 ≈ 4.03 × 10¹²**, of which about 6.0 × 10¹¹ are masked.
- **Dataset size.** Total bp and window count are not stated; per-species numbers are in Supplemental Table 1, which is not in the PDF.
  - Counted from the released corpus `plantcad/Angiosperm_65_genomes_8192bp`: train 2,638,656 / validation 329,832 / test 329,832 windows, 65 assemblies, strands roughly 50/50. Training windows × 8,192 = 21.6 Gbp; all splits = 27.0 Gbp.
  - This is consistent with the paper's indirect statement that Evo2's 9.3 T nucleotides are "over 310 times more training data than used for PlantCAD2", which implies ≲ 30 Gbp.
- **Epochs.** 491.52 M ÷ 2,638,656 = **186**.
  - **Caveat:** the HF dataset was revised on "2025-12-010" "to correct the duplicated sequences" (dataset README). The models were trained before that, on the old revision `b5b4ead`, which had duplicated windows.
  - The true number of distinct windows seen per pass is therefore unknown. 186 is the epoch count *relative to the de-duplicated corpus*.
- **Parameters.**
  - The paper says S 88M / M 311M / L 694M in the Results and Fig. 1, but L = 676M in the abstract and Methods.
  - The `.bin` files store the bidirectional (shared) Mamba2 weights as separate copies: 176/621/1,387M raw.
  - Deduplicating tensors by content gives **88.2 / 311.2 / 694.4M**, so 694M is correct.
- **Layers and width.** Read from the HF configs, since Fig. 1A is an image: S 24 × 768, M 48 × 1024, L 48 × 1536.
- **"Gene-centred" sampling.** The paper says each ±5 kb region is cut into 8,192 bp windows with a 4,096 bp step. Taken literally, a 10 kb region yields at most one or two windows, and padding or merging of overlapping gene regions is not described. In the HF corpus, `end − start` exceeds 8,192 (e.g. 14,292), which suggests merged regions.

### Botanic1 [4]
- **Tokens seen** (Methods p.35, Table S19): "reach the 314.6B-token horizon in 200,000 steps" with 192 sequences × 8,192 tokens per step. XL runs 100,000 steps × 384 sequences, the same total.
  - The `<cls>` token is included in the 8,192, so nucleotide positions seen = 200,000 × 192 × 8,191.
  - The paper notes this count is "without correcting for the fact that only 15% of their positions contribute to the loss", i.e. about 47 B loss tokens.
- **Epochs.** Not stated. 314.6 B ÷ 59,043,889,152 bp (Table S20; exactly 7,207,506 × 8,192) = **5.33**. Equivalently, 38.4 M sequences ÷ 7,207,506 windows. This is an average: the genome-length weight w_s = max(0.5, (D_s/D_max)^−½) up-weights small genomes, with 208 species at the 0.5 floor, so per-species exposure differs.
- **Parameters.** From Table S19; the HF safetensors for S/M/L match (317.9M / 687.5M / 2.111B). XL was not counted; the paper gives 3.2B (Table S19) and 3.18B (Fig. S38).
- **Held-out species.** Four species are held out but not named in the paper. In the HF test shards they are *Aegilops tauschii, Ranunculus cassubicifolius, Erythroxylum novogranatense, Riccia sorocarpa*.
- **Window counts.** "320 species" contribute windows. The 326 in Table S20 = 322 training genomes (2 without windows) + 4 held-out.

### NTv3 [5]
- **Which checkpoint.** The table describes `InstaDeepAI/NTv3_pretrained`, the current single-size backbone. Its source is **preprint v2** (dated 2026-10-28, posted 2026-10-29).
  - v2 describes only this 703M backbone ("approximately 703 million trainable parameters", §4.1.1, p.21).
  - The 2025 `NTv3_{8M,100M,650M}_pre` checkpoints belong to preprint v1 and use a different architecture.
- **Parameters.** `model.safetensors` (HF revision `fd58207`) holds 703,401,872 float32 values in 504 tensors:
  - **703,349,146 trainable parameters.** This matches the model card, InstaDeep's docs and the `num_parameters` recorded in `jax_model/hyperparameters.json`, and fits the paper's "approximately 703 million".
  - **52,726 running-variance values** (`var_ema`) of the conv blocks' RMS batch norms. These are non-trainable buffers.
  - The Hub's file-level count, 703,401,865, includes the buffers but leaves out the 7 scalar decoder `residual_scale` parameters, so it matches neither figure.
  - The checkpoint's internal name is `new_ntv3_650M_pretrained_le_1mb` (`le` = length extension). Despite the "650M" in that name, the model has 703M parameters.
- **Tokens seen.**
  - §4.2.5 (p.28): "The 8kb-training phase was run for 5.6 trillion (T) tokens".
  - §4.2.6: "seven stages, each consisting of ∼50 billion (B) tokens".
  - Table 4: "350B total, 50B per stage"; Supplementary Table B.1 (p.99): 200 B for stages 1–4 + 150 B for stages 5–7.
  - 5.6 T + 0.35 T = **5.95 T**.
  - Batches were 8 M tokens per update, with 4,194,304 (2²²) tokens of a single length yielded at a time.
- **This contradicts two other sources.**
  - InstaDeep's model docs say "9 trillion base pairs".
  - v1 gave 10.5 T for the 8-kb stage (≈10.85 T in total). That figure described the `_pre` models.
  - The table uses v2 because it is the paper for this checkpoint.
- **Epochs.**
  - Stated: "approximately 3.1 epochs over the 8kb-training filtered dataset" (≈1.8 T tokens; 5.6 T ÷ 1.809 T = 3.10).
  - Over all ≈8 T unique nt, 5.95 T is ≈0.74 nominal passes. In practice the 6.2 T of whole eukaryotic genomes are only sampled during the 350 B-token extension, so most of that sequence is never seen.
- **Dataset size** (§4.2.1): "approximately 8 trillion composed of 6.2 trillion from the ncbi_eukaryotic_genomes subset, and 1.8 trillion from all other subsets". Sequences < 1 kb were removed, and eukaryotic genome sequences ≤ 32 kb (≈800 B nt) too.
- **Objective** (§4.2).
  - BERT masking: 15% selected; of those, 80% become [MASK], 10% a random token and 10% are left unchanged.
  - The loss is divided by all non-padding positions rather than the masked ones ("smaller than a conventional per-masked-token cross-entropy by a factor of approximately the masking rate").
  - Pre-training is MLM only. Post-training and annotation are separate single-objective stages (Table 4).
- **Architecture** (§4.1.1).
  - A 16-dim token embedding feeds a kernel-15 stem projecting to 1024 channels.
  - The encoder widens "1024, 1194, 1365, 1536, 1706, 1877, 2048" over six max-pool blocks.
  - The transformer is 14 layers, GQA with 8 query / 2 KV heads, per-head dim 192, per-head Q/K/V LayerNorm, RMSNorm pre+post, gated FFN with hidden 4d/3, and RoPE.
  - The decoder up-samples by nearest-neighbour repetition, narrowing back to each encoder stage's width, so the 1-bp output is 1024 wide. The code has `num_downsamples + 1` = 7 decoder blocks (they also undo the initial pool).
- **Compute** (Supplementary Table B.1): 4,119 H100 GPU-h for the 8-kb stage (16 GPUs, about 11 days) + 155 + 125 GPU-h for length extension.
- **Post-training** (`NTv3_tracks`, `NTv3_annot_*`; not in the table):
  - 16,262 functional tracks over 15 genomes (human, mouse, pig, sheep, horse, chicken, zebrafish, fly, worm, A. thaliana, rice, maize, wheat, soybean, cotton).
  - 2.5 T tokens at 131 kb + 1.0 T at 1 Mb + 5 B mixed-length tokens, functional tracks only.
  - These models use a 16-token soft-masked vocabulary (adds `a t c g n` at ids 11–15). This is the only NTv3 variant whose input tokens carry the soft mask; it is not the pretrained backbone in the table.
- **For comparison, the 2025 `_pre` recipe (v1, read via Europe PMC PPR1230501).**
  - 8M/100M/650M models (transformer 2/6/12 layers, d = 256/768/1536, 7 down-sampling stages).
  - Same data, objective and curriculum shape, but a 10.5 T-token 8-kb stage (5.8 epochs), ≈10.85 T in total.

### Embedding dimension and vocabulary size
- **Embedding dim** is the model width d, i.e. the residual-stream / hidden size. Where the per-nucleotide hidden state a user actually extracts has a different width, that width is given in brackets.
- **GPN.** `hidden_size: 512` in `songlab/gpn-brassicales/config.json`, and SI Table S3 "Embedding dimension (D) 512". The vocabulary of 7 is from the HF `tokenizer.json`; the config says `vocab_size: 7`. Bases are lowercase tokens, and the tokenizer's `Lowercase` normalizer folds all input to lowercase. Soft-masking therefore never reaches the model; it only sets loss weights in the training script, which reads the case of the raw string before tokenizing.
- **PlantCAD1/2.** d = `d_model` from the HF configs. The RC-equivariant RCPS embedding "doubles the output dimensionality" (`modeling_rcps.py`: output shape `(batch, seq_len, d_model * 2)`), so the hidden states are 2·d wide. The second half is the reverse-complement channel copy; the PlantCAD papers split and average the two halves to get an RC-invariant d-dim embedding. A hidden state extracted without that split is 2·d wide, e.g. 3,072 channels for PlantCAD2-L.
  - The tokenizer has 7 entries, the same set as GPN. The config's `vocab_size: 8` is the embedding matrix padded to `pad_vocab_size_multiple: 8`. There is no N token: N maps to `[UNK]`. As with GPN, the tokenizer has a `Lowercase` normalizer, so the case of the input (soft-masking) never reaches the model.
- **Botanic1.** `hidden_size` from the HF configs (1024/1024/1536), matching Table S19; XL 1792 is from Table S19. The vocabulary of 9 is stated in the paper (p.35) and in the config (`vocab_size: 9`). `vocab.json` additionally lists `<eos>`/`<bos>` (ids 9, 10), but these lie outside the 9-row embedding and are not used. The final embedding is d-wide (no RC doubling).
- **NTv3_pretrained.**
  - v2 §4.1.1: "Pre-training used an 11-token vocabulary: six special tokens followed by the five nucleotide symbols in the order A, T, C, G, N at indices 6 to 10". The docs give the order `<unk> <pad> <mask> <cls> <eos> <bos>` for the specials.
  - The transformer trunk is 2048 wide.
  - The decoder narrows back to the stem width, so the per-base output is 1024 wide. The docs confirm `embedding`: `(batch, L, 1024)` and `after_transformer_embedding`: `(batch, L/128, 2048)`.
  - The vocabulary is uppercase only, and, unlike the GPN/PlantCAD/Botanic1 tokenizers, the NTv3 tokenizer does not fold case: a lowercase base becomes `<unk>` (`tokenization_ntv3.py` splits into characters and maps anything outside `vocab.json` to `<unk>`). Soft-masked input must therefore be upper-cased first. Upper-cased, the model sees plain ACGTN and no repeat information. IUPAC codes are not in the vocabulary: the tokenizer maps them to `<unk>`, and InstaDeep recommends mapping them to `N` beforehand.

## Check against the code
Checked 2026-12-07 by reading the code (nothing was executed) at these commits: GitHub `songlab-cal/gpn` (main `dc5fd28`, plus tag `analysis-archive-2026-08-18`), `plantcad/plantcad` (main `5f28c15`) and `instadeepai/nucleotide-transformer` (main `b8338ef`). The HF remote code and configs were read from the model repositories on Hugging Face; for the gated `InstaDeepAI/NTv3_pretrained` this was done on 2026-12-09, at revision `fd58207`.
✓ = code agrees with the table. ✗ = code or repository disagrees with the paper; the table follows the code or checkpoint. ? = not checkable in public code.

**GPN.** The published model code is `src/gpn/ss/model.py` (`ConvNetConfig`, `ConvNetForMaskedLM`). The published training run is `analysis/gpn_arabidopsis/train.sh` + `train_secondpart.sh` + `config.yaml` at the archive tag.
- ✓ 25 layers, d=512, kernel 9, dilation schedule `min(2**i, 32)` for i in 0..5, cycled; one-hot input embedding; 7-token vocabulary (config defaults equal the released config).
- ✓ 15% MLM via `DataCollatorForLanguageModeling`. This is the Hugging Face default 80/10/10, which the paper does not state.
- ✓ Loss weight `soft_masked_loss_weight_train 0.1` on lowercase bases; evaluation uses weight 0.
- ✓ 120,000 steps (constant LR 1e-3, 1k warm-up) + 30,000 steps cosine, batch 2,048, fp16.
- ✓ Dataset config: `window_size 512`, `step_size 256`, `add_rc: True`, `promoter_upstream 1000`, `subsample_to_target: True` (A. thaliana), chr4/chr5 held out for validation/test.
- ✓ `get_balanced_intervals`: exons and promoters each padded by `window_size // 2` = 256 bp with ±100 bp jitter, plus an equal amount of random intervals.
- **New detail:** `run_mlm.py` also flips each training window to its reverse complement with p = 0.5 (`data_augmentation=True`), on top of the RC rows stored in the corpus.
- **Caveat:** the main-branch recipe (`recipes/gpn_training`) is a maintained re-implementation and says it is "not an exact executable profile of every published run". It defaults to a different encoder (`encoder=convnet`, `first_kernel_size=9`, `rest_kernel_size=5`), so the archived scripts, not `main`, are what was checked.

**PlantCAD1.** Model code is the HF remote code `modeling_caduceus.py` / `modeling_rcps.py`. Training code is `src/HF_pre_train.py` + `docs/pre-training.md` in `plantcad/plantcad`; `kuleshov-group/PlantCaduceus` now redirects there.
- ✓ Mamba1 mixer (`mamba_ssm.modules.mamba_simple.Mamba`), d_state 16, bidirectional `add`, RCPS, `bidirectional_weight_tie` ties in/out projections. This explains the aliased tensors in the `.bin` files.
- ✓ 15% MLM via `DataCollatorForLanguageModeling` (80/10/10).
- ? Repeat weight. The script weights lowercase (soft-masked) bases by `soft_masked_loss_weights_train`, and the docs' example uses 0.1, but no published-run config is in the repo. The docs' example (`max_steps 120000`, LR 2e-4, per-device batch 32 × 4 accumulation) is illustrative, not the 240k-step / 2,048-batch recipe of the paper.
- ✗ (repo only): the README model table lists `PlantCaduceus_l28` as 128M. The paper and the checkpoint give 112M. The table keeps 112M.

**PlantCAD2.** Model code is the HF remote code `modeling_caduceus.py`, which supports `ssm_layer` "Mamba1" or "Mamba2". The repo docs reuse `src/HF_pre_train.py` for PlantCAD2, and `docs/PlantCAD2-overview.md` lists layers and widths.
- ✓ The mixer defaults to Mamba2. The checkpoint's mixer tensors (`A_log`, `D`, `dt_bias`, `conv1d`, `in_proj`, inner `norm`, `out_proj`) are the Mamba2 parameter set.
- ✓ d_state 64, `bidirectional_weight_tie: true`; layers/width 24 × 768, 48 × 1024, 48 × 1536 (the overview doc agrees).
- ? Training recipe (240k steps, batch 2,048, 8,192 bp, repeat weight 0.1 on dCNS-annotated repeats): no PlantCAD2 pretraining config is public. The script's soft-mask weighting acts on lowercase bases; whether the corpus's lowercase equals the dCNS repeat annotation was not checked.

**Botanic1.** No GitHub repository. The model code ships as HF remote code (`botanic1_architecture.py`, `botanic1_tokenizer.py`), which its header calls a self-contained re-implementation of the released architecture. The corpus provenance is in `8k/provenance/manifest.yaml` + `8k/release_manifest.json` of the HF dataset `living-models/Botanic1-pretraining` (gated).
- ✓ Block = `x + 0.5 · (Mamba2_fwd(RMSNorm(x)) + flip(Mamba2_bwd(flip(RMSNorm(x)))))`, with two *independent* scans. Mamba2 `headdim 64`, `d_state 128`, `chunk_size 128`, `expand 2`; untied LM head; `vocab_size 9`; tokenizer prepends `<cls>` and upper-cases input.
- Not RC-equivariant: RC averaging exists only as an optional inference flag (`average_with_reverse_complement`).
- ✓ Release manifest: 7,207,506 sequences, 59,043,889,152 bp, window 8,192, 322 train + 4 test genomes, 5,074 genomes after filtering. All match the paper.
- ✓ Sampling config:
  - `random_interval_ratio: 1.0`, `promoter_upstream: 1000`, `margin: 100`, `overlap: 50`, `max_n_fraction: 0.2`
  - MinHash `k 8`, `128` hashes, threshold `0.3`
  - `length_reweight` exponent 0.5, minimum weight 0.5; `phylo_reweight: false` (GSC off)
  - Ensembl Plants r62, `min_contig_n50 50000`, `max_genome_length_bp 1e10`, `embryophyta_only`, `phylo_prune_threshold 0.05`
- **Not in the paper:**
  - The strategy is named `coding_biased` and carries `coding_oversample_factor: 2.0`. Whether that factor is active alongside the 1:1 random ratio cannot be told without the pipeline code.
  - There is a low-complexity filter, `min_compression_ratio: 0.15`.
  - The split is `strategy: random, test_fraction: 0.01`, i.e. 4 randomly chosen whole genomes rather than a hand-picked species list.
- ? The manifest has `annotation_qc: false`, although the paper describes a 3,000–300,000 gene-record QC; an `_annotation_qc_audit.csv` ships with the corpus. Not resolved.
- ? Training objective, loss weighting, optimiser and step counts: the training stack is not public.

**NTv3_pretrained.** The JAX package `nucleotide_transformer_v3` (`config.py`, `model.py`, `layers.py`, `tokenizers.py`) in `instadeepai/nucleotide-transformer`, and the gated HF repo at revision `fd58207`: `config.json`, `configuration_ntv3.py`, `modeling_ntv3.py`, `tokenization_ntv3.py`, `vocab.json`, `jax_model/hyperparameters.json`, and the `model.safetensors` header.
- ✓ `NTv3Config` defaults: `token_embed_dim 16`, `conv_init_embed_dim 1024`, `embed_dim 2048`, `num_downsamples 6`, `num_layers 14`, `attention_heads 8`, `num_kv_heads 2`, `key_size 192`. `encoder_channels` = [1024, 1194, 1365, 1536, 1706, 1877, 2048].
- ✓ `total_downsampling = 2 ** (num_downsamples + 1)` = 128. The forward pass is an initial 2× max-pool, then a 2× max-pool after each of the 6 encoder blocks.
- ✓ The decoder has `num_downsamples + 1` = **7** up-sampling blocks, one more than the 6 encoder blocks because it also undoes the initial pool. Its last skip has 1024 channels, so the 1-bp output is 1024 wide ✓.
- ✓ Tokenizer: special tokens `<unk> <pad> <mask> <cls> <eos> <bos>` come first, then the standard tokens.
- ✓ HF `config.json` and `jax_model/hyperparameters.json` match these defaults exactly (`alphabet_size 11`, `pad_token_id 1`, `mask_token_id 2`, `value_size 192`, no conditioning). `released_sequence_length` is 1,048,576.
- ✓ PyTorch forward pass (`modeling_ntv3.py`):
  - Token embedding (11 × 16), then a stem of a kernel-15 conv to 1024 channels plus a residual width-5 standardised conv.
  - An initial 2× max-pool, then 6 encoder blocks, each of two width-5 standardised convs, with the residual zero-padded to the wider channel count and a 2× max-pool after the block.
  - 14 × (GQA + GeGLU FFN, both pre- and post-normed with RMSNorm), then a final RMSNorm.
  - 7 decoder blocks that up-sample by `repeat_interleave(2)` and add a pointwise-projected U-Net skip.
  - LM head: tanh-GELU, then a linear layer 1024 → 11 on the per-base output.
- ✓ GQA: 8 query / 2 KV heads of 192, per-head LayerNorm on Q, K and V, and scaled dot-product attention with scale 1/√192. FFN: GeGLU with hidden width ⌊4·2048/3⌋ = 2,730.
- **RoPE detail not in the table.** RoPE rotates interleaved pairs and uses a "genomic" frequency schedule, `1 / (arange(F) + geomspace(1, 8192 − F + 1, F))` with F = 96. The schedule is fixed by `MAX_POSITION 8192`, which is the bottleneck length of a 2²⁰-bp input (2²⁰ / 128).
- **Normalisation detail not in the table.** Every conv block is `RMSBatchNorm → sigmoid(1.702x)·x → conv`. The norm is batch norm without mean-centring, and it keeps an EMA running variance (momentum 0.999) that is used at inference. Those buffers are the 52,726 extra values in the safetensors file.
- ✓ Tokenizer (`tokenization_ntv3.py`): character-level, with the 11-token `vocab.json`. It does not fold case, maps every other character to `<unk>` and adds no special tokens by default.
- **Padding.** `attention_mask` is accepted but ignored. The model masks attention only on 128-bp bottleneck blocks that consist entirely of `<pad>`.
- **Precision:** the HF weights and `config.json` are float32, every per-module dtype in `jax_model/hyperparameters.json` is float32, and the PyTorch code has no reduced-precision switch: norms and conv-kernel standardisation are computed in at least float32. In the JAX package, the config's per-module compute dtypes (`stem`, `down_convolution`, `up_convolution`, `transformer_qkvo`, `transformer_ffn`) all default to float32. bf16 is applied only by the loader (`use_bf16_compute=True` by default).
- ? Pre-training code (masking, schedule, data sampling) is not public; those values come from the paper.

## Other notes and inconsistencies
- **Masking recipe.** All models use 15% MLM. PlantCAD1/2, Botanic1 and NTv3 explicitly use BERT 80/10/10 replacement. The GPN paper states only "15% … masked", but its code uses Hugging Face's `DataCollatorForLanguageModeling`, whose default is 80/10/10. The 80/10/10 rule creates a "copy" bias toward the reference base at the unchanged 10%.
- **Repeat handling.** Soft-masking is consumed by the *training pipeline*, never by the model. In every tabulated model the input reaching the network is case-free:
  - GPN and PlantCAD1/2 tokenizers lowercase everything; the Botanic1 tokenizer upper-cases everything; the `NTv3_pretrained` vocabulary is uppercase-only, and lowercase input becomes `<unk>`.
  - The training scripts read the case of the raw sequence *before* tokenizing and turn it into per-position loss weights. GPN and PlantCAD2 use a fixed 0.1 on repeat positions. Botanic1 uses 1 − 0.9·f, where f is the repeat fraction.
  - The PlantCAD1 paper states down-weighting and down-sampling without a value; its public training script and docs use 0.1 on soft-masked bases.
  - NTv3 pre-training does not mention repeat weighting.
  - The model therefore learns repeats only through how much they contribute to the loss, not from any input marking.
- **Context lengths compared.** GPN and PlantCAD1 use 512 bp; PlantCAD2 and Botanic1 use 8,192 bp. Botanic1 also has separate context-extended variants (S backbone, +300 B tokens, up to 131 kb), not tabulated. NTv3 goes up to 1 Mb.
- **Compute** (as stated):
  - GPN: 4 × A100, about 4 d.
  - PlantCAD1-l32: 8 × H100, about 25 d.
  - PlantCAD2-L: 64 × H100, about 28 d.
  - Botanic1-XL: 32 × B200, 128 h (4,103 GPU-h).
  - NTv3_pretrained: 16 × H100, about 11 d for the 8-kb stage (4,119 GPU-h; +280 GPU-h for length extension). For comparison, NTv3-650M `_pre` (v1) took 32 × H100 and 6,736 GPU-h for its 8-kb stage.

## References
1. **GPN.** Benegas G, Batra SS, Song YS. *DNA language models are powerful predictors of genome-wide variant effects.* bioRxiv 2022, doi:[10.1101/2022.08.22.504706](https://doi.org/10.1101/2022.08.22.504706); PNAS 120(44):e2311219120 (2023), doi:[10.1073/pnas.2311219120](https://doi.org/10.1073/pnas.2311219120).
   - Code: <https://github.com/songlab-cal/gpn>. Published-run scripts are at tag [`analysis-archive-2026-08-18`](https://github.com/songlab-cal/gpn/tree/analysis-archive-2026-08-18/analysis/gpn_arabidopsis).
   - Model: <https://huggingface.co/songlab/gpn-brassicales>; corpus: <https://huggingface.co/datasets/songlab/genomes-brassicales-balanced-v1>
2. **PlantCAD1 / PlantCaduceus.** Zhai J, Gokaslan A, Schiff Y, … Buckler ES, Kuleshov V. *Cross-species modeling of plant genomes at single nucleotide resolution using a pre-trained DNA language model.* bioRxiv 2024, doi:[10.1101/2024.06.04.596709](https://doi.org/10.1101/2024.06.04.596709); PNAS 122(24):e2421738122 (2025), doi:[10.1073/pnas.2421738122](https://doi.org/10.1073/pnas.2421738122).
   - Code: <https://github.com/plantcad/plantcad> (formerly `kuleshov-group/PlantCaduceus`, which now redirects there).
   - Models: <https://huggingface.co/collections/kuleshov-group/plantcaduceus-512bp-len-665a229ee098db706a55e44a>; corpus: <https://huggingface.co/datasets/kuleshov-group/Angiosperm_16_genomes>
3. **PlantCAD2.** Zhai J, Gokaslan A, Hsu S-K, … Kuleshov V, Buckler ES. *PlantCAD2: A Long-Context DNA Language Model for Cross-Species Functional Annotation in Angiosperms.* bioRxiv 2025, doi:[10.1101/2025.08.27.672609](https://doi.org/10.1101/2025.08.27.672609) (version of 2025-12-23); published in *Cell Genomics* (2026), doi:[10.1016/j.xgen.2026.101329](https://doi.org/10.1016/j.xgen.2026.101329) (per the repo README; the journal version was not read).
   - Code: <https://github.com/plantcad/plantcad> (same repo as PlantCAD1).
   - Models: <https://huggingface.co/collections/kuleshov-group/plantcad2-67e437e241a382671371a572>; corpus: <https://huggingface.co/datasets/plantcad/Angiosperm_65_genomes_8192bp>
4. **Botanic1.** Barozet A, Cabeli V, Ogier du Terrail J, Rukhovich A, … Strouk L. *BOTANIC-1: a series of long-context plant genomic foundation models in the agentic era.* bioRxiv 2026, doi:[10.64898/2026.09.04.749355](https://doi.org/10.64898/2026.09.04.749355).
   - Code: no GitHub repository. The model code ships as HF remote code in <https://huggingface.co/living-models/Botanic1-S> (and -M/-L/-XL); the report Space is <https://huggingface.co/spaces/living-models/botanic1-report>.
   - Corpus (gated): <https://huggingface.co/datasets/living-models/Botanic1-pretraining>
5. **NTv3.** Boshar S, Evans B, Tang Z, Adel Y, Bornachot Y, … de Almeida BP, Pierrot T. *A multispecies foundation model for genome function prediction, gene annotation and sequence design.* bioRxiv, doi:[10.64898/2025.12.22.695963](https://doi.org/10.64898/2025.12.22.695963).
   - **v2** (posted 2026-10-29) describes `NTv3_pretrained`.
   - **v1** (2025-12-25; titled *A foundational model for joint sequence-function multi-species modeling at scale for long-range genomic prediction*) describes the `_pre` models; read via Europe PMC PPR1230501.
   - Code: <https://github.com/instadeepai/nucleotide-transformer> (JAX package `nucleotide_transformer_v3`); model docs: <https://github.com/instadeepai/nucleotide-transformer/blob/main/docs/nucleotide_transformer_v3.md>
   - Model (gated): <https://huggingface.co/InstaDeepAI/NTv3_pretrained>, with float32 PyTorch safetensors and remote code at the root and Flax weights under `jax_model/`; checked at revision `fd58207` (2026-11-02). The `_pre` code is at commit [`2dc37b8`](https://github.com/instadeepai/nucleotide-transformer/tree/2dc37b86e16a6970fbc731751f7719d9f676f7f9).

</div>
</div>
