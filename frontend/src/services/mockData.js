// ─── Demo / Mock Data ───────────────────────────────────────────────────────
// Used when VITE_DEMO_MODE=true or when API is unavailable

export const DEMO_USER = {
  id: 1,
  name: 'Alex Johnson',
  email: 'alex@example.com',
  created_at: '2025-01-15T10:00:00Z',
}

export const DEMO_DOCUMENTS = [
  {
    id: 1,
    filename: 'intro-to-ml.pdf',
    original_filename: 'Introduction to Machine Learning.pdf',
    cloudinary_url: '',
    file_size: 2457600,
    page_count: 42,
    status: 'ready',
    chunk_count: 128,
    created_at: '2026-08-20T09:30:00Z',
  },
  {
    id: 2,
    filename: 'neural-networks.pdf',
    original_filename: 'Deep Learning & Neural Networks.pdf',
    cloudinary_url: '',
    file_size: 1843200,
    page_count: 35,
    status: 'ready',
    chunk_count: 98,
    created_at: '2026-08-22T14:15:00Z',
  },
  {
    id: 3,
    filename: 'nlp-fundamentals.pdf',
    original_filename: 'NLP Fundamentals.pdf',
    cloudinary_url: '',
    file_size: 3145728,
    page_count: 58,
    status: 'processing',
    chunk_count: null,
    created_at: '2026-08-24T08:00:00Z',
  },
]

export const DEMO_STATS = {
  total_documents: 3,
  questions_asked: 47,
  summaries_generated: 12,
  quizzes_created: 8,
}

export const DEMO_CHAT_MESSAGES = [
  {
    id: 1,
    role: 'user',
    content: 'What is Machine Learning?',
  },
  {
    id: 2,
    role: 'assistant',
    content: `Based on the uploaded document, **Machine Learning (ML)** is a subset of Artificial Intelligence that enables computers to learn and improve from experience without being explicitly programmed.

Key aspects include:
- **Learning from data**: ML algorithms identify patterns in large datasets
- **Prediction & Decision Making**: Models make predictions on new, unseen data
- **Continuous improvement**: Performance improves as more data is processed

The document describes ML as "the science of getting computers to act without being explicitly programmed" — a field that has revolutionized how we approach complex problems.`,
    sources: [{ page: 2, text: 'Machine Learning is a subset of AI...' }, { page: 5, text: 'ML algorithms identify patterns...' }],
  },
  {
    id: 3,
    role: 'user',
    content: 'What are the types of Machine Learning?',
  },
  {
    id: 4,
    role: 'assistant',
    content: `According to the document, there are **three main types** of Machine Learning:

1. **Supervised Learning** — The model is trained on labeled data (input-output pairs). Examples: classification, regression.

2. **Unsupervised Learning** — The model finds hidden patterns in unlabeled data. Examples: clustering, dimensionality reduction.

3. **Reinforcement Learning** — An agent learns by interacting with an environment and receiving rewards or penalties.

Each type has specific use cases and algorithms suited to different problem domains.`,
    sources: [{ page: 8, text: 'Three main types of ML...' }, { page: 12, text: 'Supervised learning uses labeled...' }],
  },
]

export const DEMO_SUMMARY = `## Introduction to Machine Learning — Summary

Machine Learning (ML) is a transformative branch of Artificial Intelligence that empowers computers to learn from data and improve their performance over time without explicit programming.

### Core Concepts
- **Training Data**: The foundation of any ML model — quality and quantity matter significantly
- **Features & Labels**: Structured representation of input variables and expected outputs
- **Model Generalization**: The ability to perform well on unseen data beyond the training set

### Key Algorithms Covered
The document explores fundamental algorithms including Linear Regression, Decision Trees, Random Forests, Support Vector Machines, and Neural Networks, each suited to different problem types.

### Applications
Machine Learning finds applications across healthcare (disease diagnosis), finance (fraud detection), transportation (autonomous vehicles), and natural language processing (chatbots, translation).

### Conclusion
The field continues to evolve rapidly, with deep learning and transformer architectures pushing the boundaries of what machines can perceive, understand, and create.`

export const DEMO_QUIZ = [
  {
    question_number: 1,
    question: 'What is the primary goal of Machine Learning?',
    options: [
      { key: 'A', text: 'To program computers with explicit rules for every task' },
      { key: 'B', text: 'To enable computers to learn from data without explicit programming' },
      { key: 'C', text: 'To replace human intelligence entirely' },
      { key: 'D', text: 'To create static decision-making systems' },
    ],
    correct_answer: 'B',
    explanation: 'ML enables computers to learn and improve from experience without being explicitly programmed for each task.',
  },
  {
    question_number: 2,
    question: 'Which type of Machine Learning uses labeled training data?',
    options: [
      { key: 'A', text: 'Unsupervised Learning' },
      { key: 'B', text: 'Reinforcement Learning' },
      { key: 'C', text: 'Supervised Learning' },
      { key: 'D', text: 'Semi-supervised Learning' },
    ],
    correct_answer: 'C',
    explanation: 'Supervised Learning trains on labeled input-output pairs to learn the mapping function.',
  },
  {
    question_number: 3,
    question: 'What does "overfitting" mean in the context of Machine Learning?',
    options: [
      { key: 'A', text: 'The model performs poorly on training data' },
      { key: 'B', text: 'The model learns training data too well but fails on new data' },
      { key: 'C', text: 'The model has too few parameters' },
      { key: 'D', text: 'The training dataset is too small' },
    ],
    correct_answer: 'B',
    explanation: 'Overfitting occurs when a model memorizes training data rather than learning generalizable patterns.',
  },
  {
    question_number: 4,
    question: 'Which algorithm is commonly used for classification tasks?',
    options: [
      { key: 'A', text: 'K-Means Clustering' },
      { key: 'B', text: 'Principal Component Analysis' },
      { key: 'C', text: 'Decision Trees' },
      { key: 'D', text: 'Apriori Algorithm' },
    ],
    correct_answer: 'C',
    explanation: 'Decision Trees are a supervised learning algorithm widely used for classification and regression tasks.',
  },
  {
    question_number: 5,
    question: 'In Reinforcement Learning, what does an "agent" receive to learn?',
    options: [
      { key: 'A', text: 'Labeled datasets' },
      { key: 'B', text: 'Cluster assignments' },
      { key: 'C', text: 'Rewards or penalties from the environment' },
      { key: 'D', text: 'Pre-trained model weights' },
    ],
    correct_answer: 'C',
    explanation: 'RL agents learn by interacting with an environment and receiving reward signals to optimize their behavior.',
  },
]

export function formatFileSize(bytes) {
  if (!bytes) return 'Unknown'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  })
}
