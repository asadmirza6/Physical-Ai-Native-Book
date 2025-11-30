# Data Model: Module 1 Content Generation Process

This document defines the key entities and their relationships for the "Module 1 Content Generation Process." This data model primarily governs the inputs, outputs, and intermediate artifacts involved in creating, reviewing, and integrating Module 1's educational content.

## Entities

### 1. Content Specification

Defines the detailed requirements for a piece of content to be generated or updated. These are typically YAML files.

*   **Attributes**:
    *   `id`: Unique identifier (e.g., `ros2-basics-intro-spec`).
    *   `module_id`: Reference to the module this content belongs to (e.g., `module-1`).
    *   `section_id`: Reference to the specific section within the module.
    *   `topic`: The main subject of the content (e.g., "Introduction to ROS 2 Nodes").
    *   `learning_objectives`: Key takeaways for the learner (list of strings).
    *   `target_audience`: (e.g., "Beginner", "Intermediate").
    *   `tone`: (e.g., "Formal", "Engaging", "Technical").
    *   `length_estimate`: (e.g., "500 words", "2 pages").
    *   `code_example_requirements`: Details for code examples (e.g., `language: python`, `function: publisher_node`, `framework: rclpy`).
    *   `required_keywords`: List of keywords the content should include.
    *   `reference_materials`: URLs or paths to source materials.
    *   `creation_date`: Timestamp of specification creation.
    *   `last_modified_date`: Timestamp of last modification.

### 2. AI Agent Configuration

Parameters and models used by the AI to generate content.

*   **Attributes**:
    *   `model_id`: Identifier for the specific LLM (e.g., `gemini-pro`).
    *   `version`: Version of the AI model used.
    *   `prompt_template`: The base template used to construct the prompt for the AI.
    *   `safety_guidelines`: Specific instructions or filters applied for content safety.
    *   `temperature`: Creativity setting for the AI.
    *   `max_tokens`: Maximum length of generated response.

### 3. Content Draft

A temporarily generated piece of content from the AI agent, awaiting human review.

*   **Attributes**:
    *   `id`: Unique identifier (e.g., `draft-ros2-basics-intro-v1`).
    *   `content_spec_id`: Reference to the Content Specification that drove its generation.
    *   `generated_by_model_config_id`: Reference to the AI Agent Configuration used.
    *   `generated_timestamp`: Timestamp of content generation.
    *   `content_path`: Relative path to the draft Markdown file (e.g., `docs-site/docs/module-1/ros2-basics-intro.mdx.draft`).
    *   `status`: (e.g., `draft`, `under-review`, `rejected`).
    *   `ai_confidence_score`: (Optional) AI's self-assessed confidence in meeting spec.

### 4. Approved Content

The final, human-reviewed and accepted content ready for integration into Docusaurus.

*   **Attributes**:
    *   `id`: Unique identifier (e.g., `approved-ros2-basics-intro-v1`).
    *   `content_spec_id`: Reference to the Content Specification.
    *   `approved_by_reviewer_id`: Identifier of the human reviewer.
    *   `approved_timestamp`: Timestamp of final approval.
    *   `content_path`: Relative path to the approved Markdown file (e.g., `docs-site/docs/module-1/ros2-basics-intro.mdx`).
    *   `version`: Semantic version of the content.
    *   `source_draft_id`: Reference to the Content Draft it originated from.
    *   `edit_summary`: Brief description of changes made during review.

### 5. Review Feedback

Structured feedback provided by human reviewers during the refinement process.

*   **Attributes**:
    *   `id`: Unique identifier.
    *   `content_draft_id`: Reference to the Content Draft being reviewed.
    *   `reviewer_id`: Identifier of the human reviewer.
    *   `timestamp`: Timestamp of feedback submission.
    *   `comments`: Detailed text comments.
    *   `suggestions`: Specific suggestions for improvement.
    *   `severity`: (e.g., `critical`, `major`, `minor`).
    *   `status`: (e.g., `open`, `resolved`).

## Relationships

*   **Content Specification** `1 -- N` **Content Draft** (One spec can generate multiple drafts for iteration)
*   **AI Agent Configuration** `1 -- N` **Content Draft** (One config can generate many drafts)
*   **Content Draft** `1 -- N` **Review Feedback** (One draft can receive multiple feedback items)
*   **Content Draft** `1 -- 1` **Approved Content** (An approved content piece originates from one draft)
*   **Content Specification** `1 -- 1` **Approved Content** (An approved content piece fulfills one spec)
