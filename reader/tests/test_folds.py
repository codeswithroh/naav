import random

from PIL import Image

from naav_reader.augment import vary
from naav_reader.folds import assign_folds, related_groups
from naav_reader.readings import merge_readings

SAME = "कोणे गावी असेल अगर किले मारी असेल त्यास हुजूर पाठवणे या कामास सुभानजी नलवड हुजुरे"
TEXTS = {
    "a": SAME,
    "b": SAME + " येणे",
    "c": "श्रीमंत राजश्री पंत प्रधान स्वामीचे शेवेसी",
    "d": "मौजे कोरटी चावर मौजे निरगुड चावर मौजे मदनवाडी",
}


def test_copies_of_one_passage_share_a_group():
    assert ["a", "b"] in related_groups(TEXTS)


def test_copies_never_straddle_folds():
    folds = assign_folds(TEXTS, 3)
    assert folds["a"] == folds["b"]
    assert set(folds.values()) == {0, 1, 2}


def test_pinned_passages_and_their_copies_go_first():
    folds = assign_folds(TEXTS, 3, first=["b"])
    assert folds["a"] == folds["b"] == 0


def test_vary_keeps_a_readable_rgb_page():
    page = vary(Image.new("L", (400, 120), 255), random.Random(1))
    assert page.mode == "RGB" and page.width > 200


def test_readings_are_weighted_by_agreement():
    merged = merge_readings("नाव  एक", ["नाव एक", "नाव दोन", ""])
    assert merged[0] == {"text": "नाव एक", "weight": 0.5}
    assert len(merged) == 2
