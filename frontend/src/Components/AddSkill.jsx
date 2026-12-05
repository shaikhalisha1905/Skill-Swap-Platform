import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../Style/AddSkill.css";

function AddSkill() {
  const navigate = useNavigate();

  const [skill, setSkill] = useState("");
  const [category, setCategory] = useState("");
  const [otherCategory, setOtherCategory] = useState("");
  const [description, setDescription] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [document, setDocument] = useState(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");
    setLoading(true);

    const user = JSON.parse(
      localStorage.getItem("user")
    );

    if (!user || !user._id) {
      setError("Please login first.");
      setLoading(false);
      return;
    }

    // If Other is selected, category must be entered
    if (category === "Other" && !otherCategory.trim()) {
      setError("Please enter your category.");
      setLoading(false);
      return;
    }

    try {
      // FormData is required for file upload
      const formData = new FormData();

      formData.append("userId", user._id);
      formData.append("skill", skill);

      // Use custom category if Other is selected
      formData.append(
        "category",
        category === "Other"
          ? otherCategory.trim()
          : category
      );

      formData.append("description", description);

      formData.append(
        "additionalInfo",
        additionalInfo
      );

      if (document) {
        formData.append("document", document);
      }

      const response = await fetch(
        "http://localhost:5000/api/skills/add",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (response.ok) {
        setMessage(
          "Skill added successfully! Waiting for admin approval."
        );

        setSkill("");
        setCategory("");
        setOtherCategory("");
        setDescription("");
        setAdditionalInfo("");
        setDocument(null);

        // Reset file input
        e.target.reset();

        setTimeout(() => {
          navigate("/dashboard");
        }, 1500);

      } else {
        setError(
          data.message || "Failed to add skill."
        );
      }

    } catch (error) {
      console.error(error);

      setError(
        "Server error. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-skill-page">
      
      {/* FORM CARD */}
      <div className="skill-form-card">

        <h1>Add Your Skill</h1>

        <p>
          <br />
          Tell others what you know and what you
          can share.
        </p>


        <form onSubmit={handleSubmit}>

          {/* SKILL */}
          <label>Skill Name</label>

          <input
            type="text"
            placeholder="e.g. Web Development"
            value={skill}
            onChange={(e) =>
              setSkill(e.target.value)
            }
            required
          />


          {/* CATEGORY */}
          <label>Category</label>

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);

              // Clear custom category if user changes
              if (e.target.value !== "Other") {
                setOtherCategory("");
              }
            }}
            required
          >

            <option value="">
              Select Category
            </option>

            <option value="Technology">
              Technology
            </option>

            <option value="Programming">
              Programming
            </option>

            <option value="Web Development">
              Web Development
            </option>

            <option value="Database">
              Database
            </option>

            <option value="Design">
              Design
            </option>

            <option value="Marketing">
              Marketing
            </option>

            <option value="Communication">
              Communication
            </option>

            <option value="Finance">
              Finance
            </option>

            <option value="Other">
              Other
            </option>

          </select>


          {/* OTHER CATEGORY */}
          {category === "Other" && (
            <>
              <label>Enter Your Category</label>

              <input
                type="text"
                placeholder="e.g. Photography, Cooking..."
                value={otherCategory}
                onChange={(e) =>
                  setOtherCategory(e.target.value)
                }
                required
              />
            </>
          )}


          {/* DESCRIPTION */}
          <label>Description</label>

          <textarea
            placeholder="Describe your skill..."
            value={description}
            onChange={(e) =>
              setDescription(e.target.value)
            }
            required
          />


          {/* ADDITIONAL INFORMATION */}
          <label>
            Additional Information
          </label>

          <textarea
            className="additional-info"
            placeholder="Add any additional information about your skill or work..."
            value={additionalInfo}
            onChange={(e) =>
              setAdditionalInfo(e.target.value)
            }
          />


          {/* DOCUMENT */}
          <label>
            Upload Document
          </label>

          <input
            type="file"
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
            onChange={(e) =>
              setDocument(e.target.files[0])
            }
          />

          <small className="file-help">
            Upload your work or supporting document
            (PDF, DOC, DOCX, JPG, PNG — Max 10 MB)
          </small>


          {/* BUTTON */}
          <button
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Adding Skill..."
              : "Add Skill"}
          </button>

        </form>


        {/* SUCCESS */}
        {message && (
          <p className="success-message">
            {message}
          </p>
        )}


        {/* ERROR */}
        {error && (
          <p className="error-message">
            {error}
          </p>
        )}

      </div>

    </div>
  );
}

export default AddSkill;